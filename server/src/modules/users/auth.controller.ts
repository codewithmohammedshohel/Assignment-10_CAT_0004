import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { User } from "./user.model";
import { asyncHandler } from "../../utils/asyncHandler";
import { AppError } from "../../utils/AppError";
import { signToken } from "../../utils/jwt";
import { AuthRequest } from "../../middleware/auth";

const passwordValid = (password: string) =>
  password.length >= 6 && /[A-Z]/.test(password) && /[a-z]/.test(password);

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, profileImage, phone, address, intent } = req.body;

  if (!name || !email || !password) {
    throw new AppError(400, "Name, email, and password are required");
  }
  if (!passwordValid(password)) {
    throw new AppError(400, "Password must be at least 6 characters and include upper and lower case letters");
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new AppError(409, "Email already registered");

  const hashed = await bcrypt.hash(password, 10);
  const isSeller = intent === "sell";

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password: hashed,
    profileImage: profileImage || "",
    phone: phone || "",
    address: address || "",
    role: isSeller ? "seller" : "user",
    sellerStatus: isSeller ? "pending" : undefined,
  });

  const token = signToken({ id: String(user._id), role: user.role, email: user.email });

  res.status(201).json({
    success: true,
    message: isSeller
      ? "Seller account created. Awaiting admin approval before you can list products."
      : "Account created successfully",
    data: {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        sellerStatus: user.sellerStatus,
        profileImage: user.profileImage,
      },
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) throw new AppError(400, "Email and password are required");

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user) throw new AppError(401, "Invalid email or password");
  if (user.isBanned) throw new AppError(403, "Your account has been banned");

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new AppError(401, "Invalid email or password");

  const token = signToken({ id: String(user._id), role: user.role, email: user.email });

  res.json({
    success: true,
    message: "Logged in successfully",
    data: {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        sellerStatus: user.sellerStatus,
        profileImage: user.profileImage,
      },
    },
  });
});

export const me = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await User.findById(req.user?.id).select("-password");
  if (!user) throw new AppError(404, "User not found");
  res.json({ success: true, data: user });
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie("token");
  res.json({ success: true, message: "Logged out successfully" });
});
