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

if (process.env.VERCEL) {
  // Vercel serverless: connect on cold start
  connectDB()
    .then(() => ensureAdmin())
    .catch((err) => console.error("DB/Admin init error:", err));
} else {
  start().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}

export default app;
