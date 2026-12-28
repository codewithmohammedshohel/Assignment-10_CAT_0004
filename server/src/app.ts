import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import { errorHandler, notFound } from "./middleware/errorHandler";

import authRoutes from "./modules/users/auth.routes";
import userRoutes from "./modules/users/user.routes";
import categoryRoutes from "./modules/categories/category.routes";
import listingRoutes from "./modules/listings/listing.routes";
import orderRoutes from "./modules/orders/order.routes";
import paymentRoutes from "./modules/payments/payment.routes";
import reviewRoutes from "./modules/reviews/review.routes";
import sellerApplicationRoutes from "./modules/sellerApplications/sellerApplication.routes";
import statsRoutes from "./modules/stats/stats.routes";
import aiRoutes from "./modules/ai/ai.routes";
import { handleStripeWebhook } from "./modules/payments/payment.controller";

const app = express();

app.use(helmet());
const isAllowedOrigin = (origin?: string): boolean => {
  if (!origin) return true;
  if ([env.clientUrl, "http://localhost:3000", "http://localhost:3001"].includes(origin)) return true;
  try {
    const hostname = new URL(origin).hostname;
    return hostname === "bechedaw.com" || hostname.endsWith(".vercel.app");
  } catch {
    return false;
  }
};

app.use(
  cors({
    origin: (origin, callback) => callback(null, isAllowedOrigin(origin)),
    credentials: true,
  })
);
// Stripe webhook must receive the raw body for signature verification
app.post("/api/payments/webhook", express.raw({ type: "application/json" }), handleStripeWebhook);
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());
app.use(morgan("dev"));

app.get("/", (_req, res) => {
  res.json({ success: true, message: "Bechedaw.com API is running" });
});
app.get("/api/health", (_req, res) => {
  res.json({ success: true, status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/seller-applications", sellerApplicationRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/ai", aiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
