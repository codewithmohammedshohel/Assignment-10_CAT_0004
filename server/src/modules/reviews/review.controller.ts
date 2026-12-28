import { Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { AppError } from "../../utils/AppError";
import { AuthRequest } from "../../middleware/auth";
import { Review } from "./review.model";
import { Order } from "../orders/order.model";

export const createReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { orderId, rating, comment } = req.body;
  if (!orderId || !rating || !comment) throw new AppError(400, "orderId, rating, and comment are required");
  if (rating < 1 || rating > 5) throw new AppError(400, "Rating must be between 1 and 5");

  const order = await Order.findById(orderId);
  if (!order) throw new AppError(404, "Order not found");
  if (String(order.buyerId) !== req.user!.id) throw new AppError(403, "Only the buyer can review this order");
  if (order.status !== "delivered") throw new AppError(400, "You can only review delivered orders");

  const existing = await Review.findOne({ orderId });
  if (existing) throw new AppError(409, "This order has already been reviewed");

  const review = await Review.create({
    orderId,
    reviewerId: req.user!.id,
    sellerId: order.sellerId,
    listingId: order.listingId,
    rating,
    comment,
  });

  res.status(201).json({ success: true, message: "Review submitted", data: review });
});

export const getMyReviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const reviews = await Review.find({ reviewerId: req.user!.id })
    .populate("listingId", "title images")
    .populate("sellerId", "name")
    .sort({ createdAt: -1 });
  res.json({ success: true, data: reviews });
});

export const getSellerReviews = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sellerId = req.params.sellerId;
  const reviews = await Review.find({ sellerId })
    .populate("reviewerId", "name profileImage")
    .populate("listingId", "title")
    .sort({ createdAt: -1 });
  res.json({ success: true, data: reviews });
});

export const getFeaturedReviews = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const reviews = await Review.find({ rating: { $gte: 4 }, comment: { $ne: "" } })
    .populate("reviewerId", "name profileImage")
    .populate("listingId", "title")
    .sort({ rating: -1, createdAt: -1 })
    .limit(3);
  res.json({ success: true, data: reviews });
});

export const adminGetReviews = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const reviews = await Review.find()
    .populate("reviewerId", "name email")
    .populate("sellerId", "name email")
    .populate("listingId", "title")
    .sort({ createdAt: -1 });
  res.json({ success: true, data: reviews });
});

export const adminDeleteReview = asyncHandler(async (req: AuthRequest, res: Response) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw new AppError(404, "Review not found");
  res.json({ success: true, message: "Review removed" });
});
