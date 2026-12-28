import { Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { AppError } from "../../utils/AppError";
import { AuthRequest } from "../../middleware/auth";
import { Order } from "./order.model";
import { Listing } from "../listings/listing.model";
import { Payment } from "../payments/payment.model";
import Stripe from "stripe";
import { env } from "../../config/env";

export const createOrder = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { listingId, shippingAddress } = req.body;
  if (!listingId || !shippingAddress) throw new AppError(400, "Listing and shipping address are required");

  const listing = await Listing.findById(listingId);
  if (!listing) throw new AppError(404, "Listing not found");
  if (!["approved", "active"].includes(listing.status)) {
    throw new AppError(400, "This listing is not available for purchase");
  }
  if (String(listing.sellerId) === req.user!.id) {
    throw new AppError(400, "You cannot buy your own listing");
  }

  // Prevent duplicate active/paid order for same listing
  const existing = await Order.findOne({
    listingId,
    paymentStatus: { $in: ["paid"] },
  });
  if (existing) throw new AppError(409, "This listing has already been sold");

  const order = await Order.create({
    buyerId: req.user!.id,
    sellerId: listing.sellerId,
    listingId: listing._id,
    amount: listing.price, // amount from DB, never trust frontend
    status: "pending",
    paymentStatus: "unpaid",
    shippingAddress,
  });

  res.status(201).json({ success: true, message: "Order created", data: order });
});

export const getMyOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const role = req.user!.role;
  const { page = "1", limit = "20", status } = req.query as Record<string, string>;
  const filter: any = {};
  if (role === "seller") {
    // seller purchases view uses ?type=purchases
    if (req.query.type === "sales") filter.sellerId = req.user!.id;
    else if (req.query.type === "purchases") filter.buyerId = req.user!.id;
    else filter.$or = [{ sellerId: req.user!.id }, { buyerId: req.user!.id }];
  } else if (role === "admin") {
    // admin can see all via /admin/orders route; this is fallback
  } else {
    filter.buyerId = req.user!.id;
  }
  if (status) filter.status = status;

  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.max(1, Math.min(50, parseInt(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [data, total] = await Promise.all([
    Order.find(filter)
      .populate("listingId", "title images price")
      .populate("buyerId", "name email profileImage")
      .populate("sellerId", "name email profileImage businessName")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Order.countDocuments(filter),
  ]);

  res.json({ success: true, data, meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
});

export const getOrderById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const order = await Order.findById(req.params.id)
    .populate("listingId", "title images price condition location")
    .populate("buyerId", "name email profileImage phone address")
    .populate("sellerId", "name email profileImage businessName");
  if (!order) throw new AppError(404, "Order not found");

  const uid = req.user!.id;
  const isParty = [String(order.buyerId._id), String(order.sellerId._id)].includes(uid);
  if (!isParty && req.user!.role !== "admin") throw new AppError(403, "Access denied");

  res.json({ success: true, data: order });
});

export const updateOrderStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status } = req.body as { status: string };
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError(404, "Order not found");

  const uid = req.user!.id;
  const isBuyer = String(order.buyerId) === uid;
  const isSeller = String(order.sellerId) === uid;
  const isAdmin = req.user!.role === "admin";

  const allowed = ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];
  if (!allowed.includes(status)) throw new AppError(400, "Invalid status");

  // Role-based transitions
  if (status === "shipped") {
    if (!isSeller && !isAdmin) throw new AppError(403, "Only seller can mark as shipped");
    if (order.paymentStatus !== "paid") throw new AppError(400, "Order must be paid before shipping");
  } else if (status === "delivered") {
    if (!isBuyer && !isSeller && !isAdmin) throw new AppError(403, "Not allowed");
    if (!["shipped", "confirmed"].includes(order.status)) throw new AppError(400, "Order cannot be marked delivered from current state");
  } else if (status === "cancelled") {
    if (!isBuyer && !isAdmin) throw new AppError(403, "Only buyer or admin can cancel");
    if (order.paymentStatus === "paid") throw new AppError(400, "Paid orders must be refunded by admin");
  } else if (status === "refunded") {
    if (!isAdmin) throw new AppError(403, "Only admin can refund");
    if (order.paymentStatus !== "paid") throw new AppError(400, "Only paid orders can be refunded");

    const payment = await Payment.findOne({ orderId: order._id, status: "paid" });
    if (payment && env.stripeSecretKey && payment.transactionId.startsWith("pi_")) {
      const stripe = new Stripe(env.stripeSecretKey);
      await stripe.refunds.create({ payment_intent: payment.transactionId, reason: "requested_by_customer" });
    }
    if (payment) {
      payment.status = "refunded";
      await payment.save();
    }
    order.paymentStatus = "refunded";
  } else if (status === "confirmed") {
    if (!isAdmin) throw new AppError(403, "Only admin/system can confirm");
  }

  order.status = status as any;
  await order.save();

  // If delivered/confirmed sold, mark listing as sold
  if (["confirmed", "delivered"].includes(status)) {
    await Listing.findByIdAndUpdate(order.listingId, { status: "sold" });
  }
  // Restore listing availability when a paid order is refunded or unpaid order is cancelled
  if (["refunded", "cancelled"].includes(status)) {
    const otherPaid = await Order.exists({ listingId: order.listingId, paymentStatus: "paid", _id: { $ne: order._id } });
    if (!otherPaid) await Listing.findByIdAndUpdate(order.listingId, { status: "approved" });
  }

  res.json({ success: true, message: "Order status updated", data: order });
});

// Admin: all orders
export const adminGetOrders = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page = "1", limit = "20", status, paymentStatus, search } = req.query as Record<string, string>;
  const filter: any = {};
  if (status) filter.status = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  // search by order id
  if (search) {
    // if looks like objectId, match directly
    if (search.match(/^[0-9a-fA-F]{24}$/)) filter._id = search;
  }
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.max(1, Math.min(50, parseInt(limit) || 20));
  const skip = (pageNum - 1) * limitNum;
  const [data, total] = await Promise.all([
    Order.find(filter)
      .populate("listingId", "title price")
      .populate("buyerId", "name email")
      .populate("sellerId", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Order.countDocuments(filter),
  ]);
  res.json({ success: true, data, meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
});
