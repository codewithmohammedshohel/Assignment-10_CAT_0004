import { Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { AppError } from "../../utils/AppError";
import { User } from "./user.model";
import { AuthRequest } from "../../middleware/auth";
import { Listing } from "../listings/listing.model";

export const getMyProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user?.id).select("-password");
  if (!user) throw new AppError(404, "User not found");
  res.json({ success: true, data: user });
});

export const updateMyProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  const allowed = ["name", "profileImage", "phone", "address", "businessName", "businessDescription"];
  const updates: Record<string, unknown> = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  const user = await User.findByIdAndUpdate(req.user?.id, updates, { new: true, runValidators: true }).select("-password");
  res.json({ success: true, message: "Profile updated", data: user });
});

export const getWishlist = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user?.id).populate({ path: "wishlist", populate: { path: "categoryId", select: "name" } });
  res.json({ success: true, data: user?.wishlist || [] });
});

export const toggleWishlist = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { listingId } = req.params;
  const listing = await Listing.findById(listingId);
  if (!listing) throw new AppError(404, "Listing not found");

  const user = await User.findById(req.user?.id);
  if (!user) throw new AppError(404, "User not found");

  const idx = user.wishlist.findIndex((id) => String(id) === String(listingId));
  let action: "added" | "removed";
  if (idx >= 0) {
    user.wishlist.splice(idx, 1);
    action = "removed";
  } else {
    user.wishlist.push(listing._id as any);
    action = "added";
  }
  await user.save();
  res.json({ success: true, message: `Listing ${action} ${action === "added" ? "to" : "from"} wishlist`, data: { action } });
});

// Admin
export const adminGetUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { search, role, page = "1", limit = "10" } = req.query as Record<string, string>;
  const filter: Record<string, unknown> = {};
  if (role) filter.role = role;
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }
  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.max(1, Math.min(50, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [data, total] = await Promise.all([
    User.find(filter).select("-password").sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    User.countDocuments(filter),
  ]);

  res.json({ success: true, data, meta: { total, page: pageNum, limit: limitNum, totalPages: Math.ceil(total / limitNum) } });
});

export const adminGetUserById = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) throw new AppError(404, "User not found");
  res.json({ success: true, data: user });
});

export const adminUpdateUserStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { isBanned, role, sellerStatus } = req.body;
  const updates: Record<string, unknown> = {};
  if (typeof isBanned === "boolean") updates.isBanned = isBanned;
  if (role && ["admin", "user", "seller"].includes(role)) updates.role = role;
  if (sellerStatus && ["pending", "approved", "rejected"].includes(sellerStatus)) updates.sellerStatus = sellerStatus;
  // if promoting to seller, ensure sellerStatus exists
  if (updates.role === "seller" && !updates.sellerStatus) updates.sellerStatus = "approved";

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select("-password");
  if (!user) throw new AppError(404, "User not found");
  res.json({ success: true, message: "User updated", data: user });
});
