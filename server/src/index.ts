import app from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";

const start = async () => {
  await connectDB();
  app.listen(env.port, () => {
    console.log(`🚀 Bechedaw server running on port ${env.port}`);
  });
};

if (process.env.VERCEL) {
  // Vercel serverless: connect on cold start
  connectDB().catch((err) => console.error("DB connection error:", err));
} else {
  start().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
}

export default app;
