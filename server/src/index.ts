import app from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";
import { ensureAdmin } from "./utils/ensureAdmin";

const start = async () => {
  await connectDB();
  await ensureAdmin().catch((err) => console.error("Admin seed error:", err));
  app.listen(env.port, () => {
    console.log(`🚀 Bechedaw server running on port ${env.port}`);
  });
};

let initPromise: Promise<void> | null = null;
const ensureInitialized = (): Promise<void> => {
  if (!initPromise) {
    initPromise = connectDB()
      .then(() => ensureAdmin())
      .catch((err) => {
        initPromise = null;
        console.error("DB/Admin init error:", err);
        throw err;
      });
  }
  return initPromise;
};

if (process.env.VERCEL) {
  // Vercel serverless: await DB and admin bootstrap before handling the first request
} else {
  start().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}

export default async (req: import("express").Request, res: import("express").Response) => {
  try {
    if (process.env.VERCEL) await ensureInitialized();
    return app(req, res);
  } catch (err) {
    console.error("Server initialization failed:", err);
    return res.status(503).json({ success: false, message: "Service initializing" });
  }
};
