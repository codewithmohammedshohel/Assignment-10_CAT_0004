import { Request, Response } from "express";
import Stripe from "stripe";
import { asyncHandler } from "../../utils/asyncHandler";
import { AppError } from "../../utils/AppError";
import { AuthRequest } from "../../middleware/auth";
import { Order } from "../orders/order.model";
import { Payment } from "./payment.model";
import { env } from "../../config/env";
import { Listing } from "../listings/listing.model";

const getStripe = () => {
  if (!env.stripeSecretKey) return null;
  return new Stripe(env.stripeSecretKey);
};

const makeTxnId = () => `TXN-${Date.now()}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

export const settlePaidOrder = async (order: any, payment: any, gatewayResponse: any) => {
  if (order.status === "cancelled" || order.status === "refunded") {
    throw new AppError(400, "Order is cancelled or refunded");
  }
  if (payment.status !== "paid") {
    payment.status = "paid";
    payment.gatewayResponse = gatewayResponse;
    await payment.save();
  }
  if (order.paymentStatus !== "paid") {
    order.paymentStatus = "paid";
    order.status = "confirmed";
    await order.save();
  }
  await Listing.findByIdAndUpdate(order.listingId, { status: "sold" });
};

export const getPaymentConfig = asyncHandler(async (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      publishableKey: env.stripePublishableKey,
      demoMode: !env.stripeSecretKey,
    },
  });
});

export const createPaymentIntent = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { orderId } = req.body;
  if (!orderId) throw new AppError(400, "orderId is required");

  const order = await Order.findById(orderId);
  if (!order) throw new AppError(404, "Order not found");
  if (String(order.buyerId) !== req.user!.id) throw new AppError(403, "Not your order");
  if (order.paymentStatus === "paid") throw new AppError(409, "Order is already paid");
  if (["cancelled", "refunded"].includes(order.status)) throw new AppError(400, "Cannot pay for a cancelled/refunded order");

  // Prevent duplicate successful payment
  const existingPaid = await Payment.findOne({ orderId: order._id, status: "paid" });
  if (existingPaid) throw new AppError(409, "Payment already completed for this order");

  const amount = order.amount; // from DB only
  const stripe = getStripe();

  if (stripe) {
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: "bdt",
      metadata: { orderId: String(order._id), buyerId: req.user!.id },
      automatic_payment_methods: { enabled: true },
    });

    const payment = await Payment.create({
      orderId: order._id,
      transactionId: intent.id,
      amount,
      method: "stripe",
      status: "pending",
      gatewayResponse: { id: intent.id, status: intent.status },
    });

    return res.status(201).json({
      success: true,
      message: "Payment intent created",
      data: {
        clientSecret: intent.client_secret,
        paymentId: payment._id,
        transactionId: intent.id,
        amount,
      },
    });
  }

  // Dev fallback (no Stripe key): create pending payment record to allow local flow
  const txnId = makeTxnId();
  const payment = await Payment.create({
    orderId: order._id,
    transactionId: txnId,
    amount,
    method: "demo",
    status: "pending",
    gatewayResponse: { note: "Demo payment (no STRIPE_SECRET_KEY configured)" },
  });

  res.status(201).json({
    success: true,
    message: "Demo payment initiated (configure STRIPE_SECRET_KEY for real payments)",
    data: { clientSecret: null, paymentId: payment._id, transactionId: txnId, amount, demo: true },
  });
});

export const confirmPayment = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { orderId, transactionId } = req.body;
  if (!orderId || !transactionId) throw new AppError(400, "orderId and transactionId are required");

  const order = await Order.findById(orderId);
  if (!order) throw new AppError(404, "Order not found");
  if (String(order.buyerId) !== req.user!.id && req.user!.role !== "admin") {
    throw new AppError(403, "Not allowed");
  }
  if (order.paymentStatus === "paid") {
    return res.json({ success: true, message: "Order already paid", data: order });
  }
  if (["cancelled", "refunded"].includes(order.status)) {
    throw new AppError(400, "Cannot confirm payment for a cancelled/refunded order");
  }

  const payment = await Payment.findOne({ orderId: order._id, transactionId });
  if (!payment) throw new AppError(404, "Payment record not found");

  // Prevent duplicate processing
  if (payment.status === "paid") {
    return res.json({ success: true, message: "Payment already verified", data: { order, payment } });
  }

  const stripe = getStripe();
  let verified = false;
  let gatewayResponse: any = { verified: true };

  if (stripe && transactionId.startsWith("pi_")) {
    const intent = await stripe.paymentIntents.retrieve(transactionId);
    verified = intent.status === "succeeded";
    gatewayResponse = { id: intent.id, status: intent.status, amount: intent.amount };
    if (!verified) {
      payment.status = "failed";
      payment.gatewayResponse = gatewayResponse;
      await payment.save();
      order.paymentStatus = "failed";
      await order.save();
      throw new AppError(400, `Payment not successful. Stripe status: ${intent.status}`);
    }
  } else {
    // Demo mode: only allow when stripe is not configured
    if (stripe) throw new AppError(400, "Invalid transaction");
    verified = true;
    gatewayResponse = { demo: true, verified: true };
  }

  await settlePaidOrder(order, payment, gatewayResponse);

  res.json({ success: true, message: "Payment verified and order confirmed", data: { order, payment } });
});

export const handleStripeWebhook = asyncHandler(async (req: Request, res: Response) => {
  const stripe = getStripe();
  const signature = req.headers["stripe-signature"] as string | undefined;
  if (!stripe || !env.stripeWebhookSecret) {
    return res.status(200).json({ received: true, note: "Stripe webhook not configured" });
  }
  if (!signature) throw new AppError(400, "Missing stripe-signature header");

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body as Buffer, signature, env.stripeWebhookSecret);
  } catch {
    throw new AppError(400, "Invalid Stripe webhook signature");
  }

  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object as Stripe.PaymentIntent;
    const order = await Order.findById(intent.metadata?.orderId);
    const payment = await Payment.findOne({ transactionId: intent.id });
    if (order && payment && intent.amount === Math.round(order.amount * 100)) {
      await settlePaidOrder(order, payment, { id: intent.id, status: intent.status, webhook: true });
    }
  } else if (event.type === "payment_intent.payment_failed") {
    const intent = event.data.object as Stripe.PaymentIntent;
    const order = await Order.findById(intent.metadata?.orderId);
    if (order && order.paymentStatus !== "paid") {
      order.paymentStatus = "failed";
      await order.save();
      await Payment.updateOne({ transactionId: intent.id }, { $set: { status: "failed", gatewayResponse: { id: intent.id, status: intent.status } } });
    }
  }

  res.json({ received: true });
});

export const getMyPayments = asyncHandler(async (req: AuthRequest, res: Response) => {
  // find payments for orders belonging to user
  const role = req.user!.role;
  let orderFilter: any = {};
  if (role === "admin") orderFilter = {};
  else if (role === "seller" && req.query.type === "sales") orderFilter = { sellerId: req.user!.id };
  else orderFilter = { buyerId: req.user!.id };

  const orders = await Order.find(orderFilter).select("_id");
  const orderIds = orders.map((o) => o._id);
  const payments = await Payment.find({ orderId: { $in: orderIds } }).sort({ createdAt: -1 }).populate("orderId");
  res.json({ success: true, data: payments });
});

export const adminGetPayments = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const payments = await Payment.find()
    .populate({ path: "orderId", populate: [{ path: "buyerId", select: "name email" }, { path: "sellerId", select: "name email" }, { path: "listingId", select: "title" }] })
    .sort({ createdAt: -1 })
    .limit(200);
  res.json({ success: true, data: payments });
});
