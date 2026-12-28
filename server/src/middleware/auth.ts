import { NextFunction, Request, Response } from "express";
import { verifyToken, JwtPayload } from "../utils/jwt";
import { User } from "../modules/users/user.model";
import { AppError } from "../utils/AppError";

export interface AuthRequest extends Request {
  user?: JwtPayload & { sellerStatus?: string; isBanned?: boolean; name?: string };
}

export const authenticate = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const tokenFromHeader = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : undefined;
    const token = tokenFromHeader || req.cookies?.token;
    if (!token) return next(new AppError(401, "Authentication required"));

    const decoded = verifyToken(token);
    const dbUser = await User.findById(decoded.id).select("role sellerStatus isBanned email name");
    if (!dbUser) return next(new AppError(401, "User no longer exists"));
    if (dbUser.isBanned) return next(new AppError(403, "Your account has been banned"));

    req.user = {
      id: String(dbUser._id),
      role: dbUser.role,
      email: dbUser.email,
      name: dbUser.name,
      sellerStatus: dbUser.sellerStatus,
      isBanned: dbUser.isBanned,
    };
    next();
  } catch {
    next(new AppError(401, "Invalid or expired token"));
  }
};

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  const tokenFromHeader = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : undefined;
  const token = tokenFromHeader || req.cookies?.token;
  if (!token) return next();
  try {
    const decoded = verifyToken(token);
    const dbUser = await User.findById(decoded.id).select("role sellerStatus isBanned email name");
    if (dbUser && !dbUser.isBanned) {
      req.user = {
        id: String(dbUser._id),
        role: dbUser.role,
        email: dbUser.email,
        name: dbUser.name,
        sellerStatus: dbUser.sellerStatus,
        isBanned: dbUser.isBanned,
      };
    }
  } catch {
    // Public route: ignore invalid/expired tokens
  }
  next();
};

export const authorize = (...roles: Array<"admin" | "user" | "seller">) => {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) return next(new AppError(401, "Authentication required"));
    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, "You do not have permission to access this resource"));
    }
    next();
  };
};

export const requireApprovedSeller = (req: AuthRequest, _res: Response, next: NextFunction) => {
  if (!req.user) return next(new AppError(401, "Authentication required"));
  if (req.user.role !== "seller") return next(new AppError(403, "Seller access required"));
  if (req.user.sellerStatus !== "approved") {
    return next(new AppError(403, "Your seller account is pending approval"));
  }
  next();
};
