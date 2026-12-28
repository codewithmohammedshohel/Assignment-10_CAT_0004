import { Router } from "express";
import { validate } from "../../middleware/validate";
import { chatSchema, chatWithAssistant } from "./ai.controller";

const router = Router();

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 20;
const attempts = new Map<string, { count: number; resetAt: number }>();

const rateLimitChat = (req: any, res: any, next: any) => {
  const key = req.ip || req.socket?.remoteAddress || "unknown";
  const now = Date.now();
  const entry = attempts.get(key);

  if (!entry || entry.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
  } else if (entry.count >= MAX_REQUESTS) {
    return res.status(429).json({
      success: false,
      message: "Too many assistant messages. Please wait a minute and try again.",
    });
  } else {
    entry.count += 1;
  }

  if (attempts.size > 2000) {
    for (const [ip, value] of attempts) {
      if (value.resetAt <= now) attempts.delete(ip);
    }
  }

  next();
};

router.post("/chat", rateLimitChat, validate(chatSchema), chatWithAssistant);

export default router;
