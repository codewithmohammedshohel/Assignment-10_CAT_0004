import { Response } from "express";
import mongoose from "mongoose";
import { asyncHandler } from "../../utils/asyncHandler";
import { AuthRequest } from "../../middleware/auth";
import { User } from "../users/user.model";
import { Listing } from "../listings/listing.model";
import { Order } from "../orders/order.model";
import { SellerApplication } from "../sellerApplications/sellerApplication.model";

export const adminStats = asyncHandler(async (_req: AuthRequest, res: Response) => {
  const [userCounts, sellerCounts, listingCounts, orderAgg, monthlyOrders, monthlyListings, popularCategories, sellerAppTrends, monthlyApprovals] = await Promise.all([
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    User.aggregate([{ $match: { role: "seller" } }, { $group: { _id: "$sellerStatus", count: { $sum: 1 } } }]),
    Listing.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$amount", 0] } },
        },
      },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) } } },
      {
        $group: {
          _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          orders: { $sum: 1 },
          revenue: { $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$amount", 0] } },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $project: { _id: 0, year: "$_id.year", month: "$_id.month", orders: 1, revenue: 1 } },
    ]),
    Listing.aggregate([
      { $match: { createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) } } },
      { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, listings: { $sum: 1 } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $project: { _id: 0, year: "$_id.year", month: "$_id.month", listings: 1 } },
    ]),
    Listing.aggregate([
      { $group: { _id: "$categoryId", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
      { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "category" } },
      { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
      { $project: { _id: 0, categoryId: "$_id", name: "$category.name", count: 1 } },
    ]),
    SellerApplication.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),
    SellerApplication.aggregate([
      { $match: { createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 6)) } } },
      {
        $group: {
          _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
          pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
          approved: { $sum: { $cond: [{ $eq: ["$status", "approved"] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] } },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $project: { _id: 0, year: "$_id.year", month: "$_id.month", pending: 1, approved: 1, rejected: 1 } },
    ]),
  ]);

  const toMap = (arr: any[]) => Object.fromEntries(arr.map((x) => [x._id, x.count]));
  res.json({
    success: true,
    data: {
      users: toMap(userCounts),
      sellers: toMap(sellerCounts),
      listings: toMap(listingCounts),
      totals: orderAgg[0] || { totalOrders: 0, totalRevenue: 0 },
      monthlyOrders,
      monthlyListings,
      popularCategories,
      sellerApplications: toMap(sellerAppTrends),
      monthlyApprovals,
    },
  });
});

export const sellerStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sellerId = new mongoose.Types.ObjectId(req.user!.id);

  const [listingCounts, orderSummary, monthlyRevenue, recentOrders] = await Promise.all([
    Listing.aggregate([{ $match: { sellerId } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { sellerId } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalRevenue: { $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$amount", 0] } },
          pendingShipments: {
            $sum: { $cond: [{ $in: ["$status", ["pending", "confirmed"]] }, 1, 0] },
          },
        },
      },
    ]),
    Order.aggregate([
      { $match: { sellerId, paymentStatus: "paid" } },
      { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, revenue: { $sum: "$amount" }, orders: { $sum: 1 } } },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
      { $project: { _id: 0, year: "$_id.year", month: "$_id.month", revenue: 1, orders: 1 } },
    ]),
    Order.find({ sellerId }).populate("listingId", "title price").populate("buyerId", "name").sort({ createdAt: -1 }).limit(5),
  ]);

  const toMap = (arr: any[]) => Object.fromEntries(arr.map((x) => [x._id, x.count]));
  res.json({
    success: true,
    data: {
      listings: toMap(listingCounts),
      summary: orderSummary[0] || { totalOrders: 0, totalRevenue: 0, pendingShipments: 0 },
      monthlyRevenue,
      recentOrders,
    },
  });
});

export const userStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const buyerId = new mongoose.Types.ObjectId(req.user!.id);
  const [summary, recentOrders, recentReviews] = await Promise.all([
    Order.aggregate([
      { $match: { buyerId } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: { $cond: [{ $eq: ["$paymentStatus", "paid"] }, "$amount", 0] } },
        },
      },
    ]),
    Order.find({ buyerId }).populate("listingId", "title price images").sort({ createdAt: -1 }).limit(5),
    mongoose.model("Review").find({ reviewerId: buyerId }).populate("listingId", "title").sort({ createdAt: -1 }).limit(5),
  ]);
  const user = await User.findById(buyerId).select("wishlist");

  res.json({
    success: true,
    data: {
      summary: summary[0] || { totalOrders: 0, totalSpent: 0 },
      wishlistCount: user?.wishlist?.length || 0,
      recentOrders,
      recentReviews,
    },
  });
});
