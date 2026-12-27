import { Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { AppError } from "../../utils/AppError";
import { AuthRequest } from "../../middleware/auth";
import { SellerApplication } from "./sellerApplication.model";
import { User } from "../users/user.model";

export const createSellerApplication = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { businessName, businessDescription, nidOrDocument } = req.body;
  if (!businessName || !businessDescription) {
    throw new AppError(400, "Business name and description are required");
  }

  const user = await User.findById(req.user!.id);
  if (!user) throw new AppError(404, "User not found");
  if (user.role === "seller" && user.sellerStatus === "approved") {
    throw new AppError(400, "You are already an approved seller");
  }

  const existingPending = await SellerApplication.findOne({ userId: user._id, status: "pending" });
  if (existingPending) throw new AppError(409, "You already have a pending seller application");

  const application = await SellerApplication.create({
    userId: user._id,
    businessName,
    businessDescription,
    nidOrDocument: nidOrDocument || "",
    status: "pending",
  });

  // mark user as seller pending (so they see pending state) without granting access
  if (user.role !== "admin") {
    user.role = "seller";
    user.sellerStatus = "pending";
    user.businessName = businessName;
    user.businessDescription = businessDescription;
    await user.save();
  }

  res.status(201).json({ success: true, message: "Seller application submitted", data: application });
});

export const getMySellerApplication = asyncHandler(async (req: AuthRequest, res: Response) => {
  const application = await SellerApplication.findOne({ userId: req.user!.id }).sort({ createdAt: -1 });
  res.json({ success: true, data: application });
});

export const adminGetSellerApplications = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status } = req.query as Record<string, string>;
  const filter: any = {};
  if (status) filter.status = status;
  const data = await SellerApplication.find(filter)
    .populate("userId", "name email profileImage role sellerStatus")
    .populate("reviewedBy", "name email")
    .sort({ createdAt: -1 });
  res.json({ success: true, data });
});

export const adminReviewSellerApplication = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { status } = req.body as { status: "approved" | "rejected" };
  if (!["approved", "rejected"].includes(status)) throw new AppError(400, "Invalid status");

  const application = await SellerApplication.findById(req.params.id);
  if (!application) throw new AppError(404, "Application not found");
  if (application.status !== "pending") throw new AppError(400, "Application already reviewed");

  application.status = status;
  application.reviewedBy = req.user!.id as any;
  application.reviewedAt = new Date();
  await application.save();

  const user = await User.findById(application.userId);
  if (user) {
    if (status === "approved") {
      user.role = "seller";
      user.sellerStatus = "approved";
      user.businessName = application.businessName;
      user.businessDescription = application.businessDescription;
    } else {
      // rejection: keep as user (or seller rejected) - spec says "user stays as a user"
      user.role = "user";
      user.sellerStatus = "rejected";
    }
    await user.save();
  }

  res.json({ success: true, message: `Seller application ${status}`, data: application });
});
