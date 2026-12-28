import { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { AppError } from "../../utils/AppError";
import { Listing } from "./listing.model";
import { AuthRequest } from "../../middleware/auth";
import { Order } from "../orders/order.model";

const PUBLIC_STATUSES = ["approved", "active"];
const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getListings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    condition,
    location,
    sort = "newest",
    page = "1",
    limit = "12",
    status,
    sellerId,
    featured,
  } = req.query as Record<string, string>;

  const filter: Record<string, any> = {};

  // Only admins may query arbitrary listing statuses; public browse is approved/active only
  if (status && req.user?.role === "admin") {
    filter.status = status;
  } else {
    filter.status = { $in: PUBLIC_STATUSES };
  }

  if (search) {
    const pattern = escapeRegex(search);
    filter.$or = [
      { title: { $regex: pattern, $options: "i" } },
      { description: { $regex: pattern, $options: "i" } },
    ];
  }
  if (category) filter.categoryId = category;
  if (condition) filter.condition = condition;
  if (location) filter.location = { $regex: escapeRegex(location), $options: "i" };
  if (featured === "true") filter.isFeatured = true;
  if (sellerId) filter.sellerId = sellerId;

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  const sortMap: Record<string, any> = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    popular: { views: -1 },
  };
  const sortBy = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.max(1, Math.min(50, parseInt(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [data, total] = await Promise.all([
    Listing.find(filter)
      .populate("categoryId", "name")
      .populate("sellerId", "name profileImage businessName")
      .sort(sortBy)
      .skip(skip)
      .limit(limitNum),
    Listing.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data,
    meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) },
  });
});

export const getListingById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const existing = await Listing.findById(req.params.id);
  if (!existing) throw new AppError(404, "Listing not found");

  const isPublic = PUBLIC_STATUSES.includes(existing.status);
  const isPrivileged =
    req.user?.role === "admin" || (req.user && String(existing.sellerId) === req.user.id);
  if (!isPublic && !isPrivileged) throw new AppError(404, "Listing not found");

  const listing = isPublic
    ? await Listing.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true })
        .populate("categoryId", "name description")
        .populate("sellerId", "name profileImage businessName businessDescription createdAt")
    : await Listing.findById(req.params.id)
        .populate("categoryId", "name description")
        .populate("sellerId", "name profileImage businessName businessDescription createdAt");

  res.json({ success: true, data: listing });
});

export const createListing = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { title, description, images, price, categoryId, condition, location } = req.body;
  if (!title || !description || price === undefined || !categoryId || !condition || !location) {
    throw new AppError(400, "Missing required listing fields");
  }
  if (Number(price) < 0) throw new AppError(400, "Price cannot be negative");
  if (!Array.isArray(images) || images.length === 0) {
    throw new AppError(400, "At least one image is required");
  }

  const listing = await Listing.create({
    title,
    description,
    images,
    price: Number(price),
    categoryId,
    condition,
    location,
    sellerId: req.user!.id,
    status: "pending",
  });

  res.status(201).json({ success: true, message: "Listing submitted for admin approval", data: listing });
});

export const updateListing = asyncHandler(async (req: AuthRequest, res: Response) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError(404, "Listing not found");

  const isOwner = String(listing.sellerId) === req.user?.id;
  const isAdmin = req.user?.role === "admin";
  if (!isOwner && !isAdmin) throw new AppError(403, "You cannot edit this listing");

  // Sellers cannot directly set status/featured
  const allowed = ["title", "description", "images", "price", "categoryId", "condition", "location"];
  for (const key of allowed) {
    if (req.body[key] !== undefined) (listing as any)[key] = req.body[key];
  }
  if (typeof req.body.price === "number" && req.body.price < 0) throw new AppError(400, "Price cannot be negative");

  // If seller edits an approved listing, send back to pending for re-review (optional safe behavior)
  if (isOwner && !isAdmin && listing.status === "approved") {
    listing.status = "pending";
  }

  await listing.save();
  res.json({ success: true, message: "Listing updated", data: listing });
});

export const deleteListing = asyncHandler(async (req: AuthRequest, res: Response) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError(404, "Listing not found");

  const isOwner = String(listing.sellerId) === req.user?.id;
  const isAdmin = req.user?.role === "admin";
  if (!isOwner && !isAdmin) throw new AppError(403, "You cannot delete this listing");

  // Do not hard-delete listings with orders; mark as removed/rejected instead
  const orderCount = await Order.countDocuments({ listingId: listing._id });
  if (orderCount > 0) {
    listing.status = "rejected";
    await listing.save();
    return res.json({ success: true, message: "Listing has existing orders and was archived instead of deleted" });
  }

  await listing.deleteOne();
  res.json({ success: true, message: "Listing deleted" });
});

export const adminUpdateListingStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status, isFeatured } = req.body as { status?: string; isFeatured?: boolean };
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw new AppError(404, "Listing not found");

  const allowedStatuses = ["pending", "approved", "rejected", "sold", "active"];
  if (status) {
    if (!allowedStatuses.includes(status)) throw new AppError(400, "Invalid status");
    listing.status = status as any;
  }
  if (typeof isFeatured === "boolean") listing.isFeatured = isFeatured;

  await listing.save();
  res.json({ success: true, message: "Listing updated by admin", data: listing });
});

export const getMyListings = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { page = "1", limit = "20" } = req.query as Record<string, string>;
  const pageNum = Math.max(1, parseInt(page) || 1);
  const limitNum = Math.max(1, Math.min(50, parseInt(limit) || 20));
  const skip = (pageNum - 1) * limitNum;
  const filter = { sellerId: req.user!.id };
  const [data, total] = await Promise.all([
    Listing.find(filter).populate("categoryId", "name").sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Listing.countDocuments(filter),
  ]);
  res.json({ success: true, data, meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
});
