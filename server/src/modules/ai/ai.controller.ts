import { Request, Response } from "express";
import { z } from "zod";
import { asyncHandler } from "../../utils/asyncHandler";
import { env } from "../../config/env";
import { buildSafeContext, buildFallbackReply, askGemini } from "./ai.service";

export const chatSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Message is required")
    .max(500, "Message must be 500 characters or fewer"),
});

export const chatWithAssistant = asyncHandler(async (req: Request, res: Response) => {
  const { message } = req.body as z.infer<typeof chatSchema>;
  const context = await buildSafeContext(message);
  const matches = context.matchedListings;

  if (!env.geminiApiKey) {
    return res.json({
      success: true,
      data: {
        reply: buildFallbackReply(message, context),
        matches,
        categories: context.categories.slice(0, 12),
        source: "fallback",
      },
    });
  }

  try {
    const reply = await askGemini(message, context);
    return res.json({
      success: true,
      data: {
        reply,
        matches,
        categories: context.categories.slice(0, 12),
        source: "gemini",
      },
    });
  } catch (err) {
    console.error("Gemini assistant error:", err instanceof Error ? err.message : err);
    return res.json({
      success: true,
      data: {
        reply: buildFallbackReply(message, context),
        matches,
        categories: context.categories.slice(0, 12),
        source: "fallback",
        aiUnavailable: true,
      },
    });
  }
});
