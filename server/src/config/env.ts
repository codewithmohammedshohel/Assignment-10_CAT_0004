import dotenv from "dotenv";
dotenv.config();

const required = (key: string, fallback?: string): string => {
  const value = process.env[key] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  mongoUri: required("MONGODB_URI", "mongodb://127.0.0.1:27017/bechedaw"),
  jwtSecret: required("JWT_SECRET", "dev_jwt_secret_change_me"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  betterAuthSecret: process.env.BETTER_AUTH_SECRET || "dev_better_auth_secret",
  betterAuthUrl: process.env.BETTER_AUTH_URL || "http://localhost:5000",
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || "",
  stripePublishableKey:
    process.env.STRIPE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
};
