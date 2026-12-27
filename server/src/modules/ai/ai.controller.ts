import { Response } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { asyncHandler } from "../../utils/asyncHandler";
import { AppError } from "../../utils/AppError";
import { AuthRequest } from "../../middleware/auth";
import { env } from "../../config/env";
import { Listing } from "../listings/listing.model";
import { Category } from "../categories/category.model";

const SYSTEM_PROMPT = `You are Bechedaw Assistant, the helpful shopping assistant for Bechedaw.com (a community buy-and-sell marketplace for pre-owned goods).
Rules:
- Only recommend listings that are explicitly provided in the context. Never invent listings, prices, sellers, or availability.
- If no matching listing is provided, say so clearly and suggest how to refine the search (category, location, price range, condition).
- You may explain listing conditions (new, like-new, used, refurbished), pricing tips, and how buying/selling works on Bechedaw.
- Buying flow: browse listing -> Buy Now -> pay securely -> seller ships -> buyer marks delivered -> buyer leaves review.
- Selling flow: register as seller -> admin approves -> create listing -> admin approves listing -> receive orders.
- Payments are processed securely through the platform; never ask for card details.
- Be concise, friendly, and practical. Use BDT for prices when mentioned.`;

function extractKeywords(message: string) {
  const stop = new Set(["i", "need", "want", "a", "an", "the", "in", "for", "to", "buy", "sell", "under", "below", "above", "with", "and", "or", "me", "find", "looking", "bdt", "taka", "price"]);
  return message
    .toLowerCase()
    .replace(/[^a-z0-9\s.-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stop.has(w))
    .slice(0, 6);
}

export const chatWithAssistant = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { message } = req.body as { message?: string };
  if (!message || !message.trim()) throw new AppError(400, "Message is required");

  const keywords = extractKeywords(message);
  const priceMatch = message.match(/(\d[\d,]*)/);
  const maxPrice = priceMatch ? Number(priceMatch[1].replace(/,/g, "")) : undefined;

  const listingFilter: any = { status: { $in: ["approved", "active"] } };
  if (keywords.length > 0) {
    listingFilter.$or = [
      { title: { $regex: keywords.join("|"), $options: "i" } },
      { description: { $regex: keywords.join("|"), $options: "i" } },
      { location: { $regex: keywords.join("|"), $options: "i" } },
    ];
  }
  if (maxPrice && maxPrice > 100) {
    // treat as max price only when message suggests budget
    if (/under|below|max|budget|within/i.test(message)) listingFilter.price = { $lte: maxPrice };
  }

  const [listings, categories] = await Promise.all([
    Listing.find(listingFilter)
      .populate("categoryId", "name")
      .populate("sellerId", "name businessName")
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(6)
      .select("title price condition location description categoryId sellerId images"),
    Category.find({ isActive: true }).select("name description").limit(20),
  ]);

  const context = {
    categories: categories.map((c) => ({ name: c.name, description: c.description })),
    matchedListings: listings.map((l: any) => ({
      id: l._id,
      title: l.title,
      price: l.price,
      condition: l.condition,
      location: l.location,
      category: l.categoryId?.name || "",
      seller: l.sellerId?.businessName || l.sellerId?.name || "Seller",
      description: (l.description || "").slice(0, 140),
    })),
  };

  // Fallback when no API key
  if (!env.geminiApiKey) {
    const reply = context.matchedListings.length
      ? `I found ${context.matchedListings.length} matching listing(s) on Bechedaw:\n` +
        context.matchedListings
          .map((l, i) => `${i + 1}. ${l.title} — BDT ${l.price} (${l.condition}, ${l.location})`)
          .join("\n") +
        "\n\nYou can open a listing to see full details or use filters for category, price, condition, and location."
      : "I couldn't find matching listings in the current marketplace data. Try searching by category, location, condition, or a price range (e.g., 'used laptop under 30000 BDT in Dhaka').";
    return res.json({ success: true, data: { reply, matches: context.matchedListings, source: "fallback" } });
  }

  try {
    const genAI = new GoogleGenerativeAI(env.geminiApiKey);
    const model = genAI.getGenerativeModel({ model: env.geminiModel, systemInstruction: SYSTEM_PROMPT });
    const prompt = `User message: ${message}\n\nPlatform context (JSON):\n${JSON.stringify(context)}\n\nRespond helpfully. If recommending products, reference only the matchedListings above.`;
    const result = await model.generateContent(prompt);
    const reply = result.response.text();

    res.json({ success: true, data: { reply, matches: context.matchedListings, source: "gemini" } });
  } catch (err: any) {
    // Graceful fallback on AI error
    const reply = context.matchedListings.length
      ? `I had trouble reaching the AI service, but here are matching listings from Bechedaw:\n` +
        context.matchedListings.map((l, i) => `${i + 1}. ${l.title} — BDT ${l.price} (${l.condition}, ${l.location})`).join("\n")
      : "I couldn't reach the AI service right now. Please try again, or browse listings by category and filters.";
    res.json({ success: true, data: { reply, matches: context.matchedListings, source: "fallback", error: "AI service unavailable" } });
  }
});
