import { GoogleGenAI } from "@google/genai";
import { env } from "../../config/env";
import { Listing } from "../listings/listing.model";
import { Category } from "../categories/category.model";

export type SafeListing = {
  id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  category: string;
  seller: string;
  description: string;
  url: string;
};

export type SafeCategory = {
  id: string;
  name: string;
  description: string;
  url: string;
};

export type AssistantContext = {
  matchedListings: SafeListing[];
  categories: SafeCategory[];
  faq: { topic: string; answer: string }[];
  filters: {
    keywords: string[];
    maxPrice?: number;
    minPrice?: number;
    location?: string;
    condition?: string;
    category?: string;
    isInformational: boolean;
  };
};

const SYSTEM_PROMPT = `You are Bechedaw Assistant, the helpful shopping assistant for Bechedaw.com, a community marketplace for pre-owned goods in Bangladesh.

STRICT RULES:
1. Only recommend or mention listings that appear verbatim in the "matchedListings" array of the provided platform context. Never invent listings, titles, prices, sellers, locations, conditions, stock, or availability.
2. Copy listing titles, prices (BDT), conditions, and locations exactly as given in the context. Include the listing link when recommending a listing.
3. If "matchedListings" is empty, say clearly that no matching listings are currently available on Bechedaw, and suggest refining by category, location, budget, or condition. Never substitute a made-up example.
4. Answer questions about categories using only "categories" from the context.
5. Answer questions about buying, selling, payments, order status, conditions, and reviews using only the "platformFaq" provided. Do not claim features that are not described there.
6. Never ask for or mention credit card numbers, passwords, OTPs, or personal data. Never reveal database details, API keys, or internal system information.
7. Be concise, friendly, and practical. Use BDT for prices. Format short lists with line breaks.`;

const PLATFORM_FAQ = [
  {
    topic: "buying",
    keywords: ["buy", "purchase", "order", "checkout", "how to buy", "buy now"],
    answer:
      "To buy on Bechedaw: browse or search listings → open a listing to check its condition, price, and location → click Buy Now → complete payment securely through the platform → the seller ships the item → confirm delivery → leave a review. Only approved, available listings can be purchased.",
  },
  {
    topic: "selling",
    keywords: ["sell", "seller", "become a seller", "list an item", "create listing", "post"],
    answer:
      "To sell on Bechedaw: register an account → apply from your dashboard (Become a Seller) → wait for an admin to approve your seller application → create a listing with title, price, condition, location, description, and photos → an admin approves the listing before it appears publicly. Pending sellers cannot create listings.",
  },
  {
    topic: "payments",
    keywords: ["pay", "payment", "stripe", "sslcommerz", "refund", "transaction", "money", "cash"],
    answer:
      "Payments are processed securely through the platform's server-side payment flow (Stripe, with a configured sandbox/demo fallback). Bechedaw generates a unique transaction ID and protects against duplicate payments. Never send card details or money directly to a seller outside the platform.",
  },
  {
    topic: "reviews",
    keywords: ["review", "rating", "feedback", "trust", "rate seller"],
    answer:
      "Buyers can leave a review only for an order that has been marked Delivered, and only once per order. Reviews reflect real completed transactions and help other buyers judge seller trustworthiness.",
  },
  {
    topic: "conditions",
    keywords: ["condition", "like-new", "like new", "used", "refurbished", "new", "quality"],
    answer:
      "Listings use four conditions: New (unused), Like-new (barely used, minimal signs of wear), Used (visible signs of use, fully functional), and Refurbished (restored and tested). Always read the listing description and ask about details before buying.",
  },
  {
    topic: "safety",
    keywords: ["safe", "safety", "scam", "fraud", "verify", "verified"],
    answer:
      "Buy from approved listings, check the seller's profile and reviews, compare prices, and keep all payments on the platform. Avoid off-platform deals and inspect items on delivery when possible.",
  },
  {
    topic: "categories",
    keywords: ["category", "categories", "what can i buy", "types of products"],
    answer:
      "Use the active categories listed in the platform context to see what can be browsed on Bechedaw, or visit the Categories page to filter listings.",
  },
];

const STOP_WORDS = new Set([
  "i", "need", "want", "a", "an", "the", "in", "for", "to", "buy", "sell", "under", "below", "above",
  "with", "and", "or", "me", "find", "looking", "bdt", "taka", "price", "used", "new", "like",
  "please", "can", "you", "show", "suggest", "recommend", "some", "any", "do", "have", "is", "are",
  "how", "what", "about", "on", "of", "at", "my", "from", "get", "tell", "help", "good", "best",
]);

const LOCATIONS = [
  "dhaka", "chattogram", "chittagong", "sylhet", "rajshahi", "khulna", "barishal", "rangpur",
  "mymensingh", "gazipur", "narayanganj", "cumilla", "jessore", "savar", "uttara", "dhanmondi",
  "mirpur", "gulshan", "banani", "motijheel", "bashundhara", "rampura", "malibagh",
];

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function detectIntent(message: string, categories: SafeCategory[]) {
  const normalized = message.toLowerCase();
  const budgetMatch = normalized.match(/(?:under|below|within|max|less than|up to|budget of|around)\s*(?:bdt|taka)?\s*(\d[\d,]*)/);
  const minMatch = normalized.match(/(?:above|over|at least|more than|min(?:imum)?)\s*(?:bdt|taka)?\s*(\d[\d,]*)/);

  const maxPrice = budgetMatch ? Number(budgetMatch[1].replace(/,/g, "")) : undefined;
  const minPrice = minMatch ? Number(minMatch[1].replace(/,/g, "")) : undefined;

  const location = LOCATIONS.find((loc) => new RegExp(`\\b${escapeRegex(loc)}\\b`, "i").test(normalized));
  const condition = (["like-new", "refurbished", "used", "new"] as const).find((c) =>
    new RegExp(`\\b${escapeRegex(c)}\\b`, "i").test(normalized)
  );

  const matchedCategory = categories.find(
    (c) => c.name.length > 2 && new RegExp(`\\b${escapeRegex(c.name.toLowerCase())}\\b`, "i").test(normalized)
  );

  const keywords = normalized
    .replace(/[^a-z0-9\s.-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w) && !LOCATIONS.includes(w) && !/^\d+$/.test(w))
    .slice(0, 6);

  const matchedFaq = PLATFORM_FAQ.filter((item) => item.keywords.some((k) => normalized.includes(k))).map(
    ({ topic, answer }) => ({ topic, answer })
  );
  const isInformational =
    matchedFaq.length > 0 &&
    !maxPrice &&
    !minPrice &&
    !location &&
    !condition &&
    !matchedCategory &&
    /^(how|what|why|when|can|do|does|is|are|tell|explain)/i.test(message.trim());
  const faq = isInformational ? matchedFaq : [];

  return { keywords, maxPrice, minPrice, location, condition, category: matchedCategory?.name, faq, isInformational };
}

export async function buildSafeContext(message: string): Promise<AssistantContext> {
  const categoryDocs = await Category.find({ isActive: true })
    .select("name description")
    .sort({ name: 1 })
    .limit(30);

  const categories: SafeCategory[] = categoryDocs.map((c) => ({
    id: String(c._id),
    name: c.name,
    description: c.description || "",
    url: `/categories/${c._id}`,
  }));

  const intent = detectIntent(message, categories);
  const isInformational = intent.isInformational;

  const filter: Record<string, unknown> = { status: { $in: ["approved", "active"] } };

  if (!isInformational && intent.keywords.length > 0) {
    const pattern = intent.keywords.map(escapeRegex).join("|");
    filter.$or = [
      { title: { $regex: pattern, $options: "i" } },
      { description: { $regex: pattern, $options: "i" } },
      { location: { $regex: pattern, $options: "i" } },
    ];
  }
  if (intent.maxPrice && intent.maxPrice > 0) filter.price = { ...(filter.price as object), $lte: intent.maxPrice };
  if (intent.minPrice && intent.minPrice > 0) filter.price = { ...(filter.price as object), $gte: intent.minPrice };
  if (intent.location) filter.location = { $regex: escapeRegex(intent.location), $options: "i" };
  if (intent.condition) filter.condition = intent.condition;
  if (intent.category) {
    const cat = categories.find((c) => c.name === intent.category);
    if (cat) filter.categoryId = cat.id;
  }

  const listingDocs = isInformational
    ? []
    : await Listing.find(filter)
        .populate("categoryId", "name")
        .populate("sellerId", "name businessName")
        .sort({ isFeatured: -1, createdAt: -1 })
        .limit(6)
        .select("title price condition location description categoryId sellerId images");

  const matchedListings: SafeListing[] = listingDocs.map((l: any) => ({
    id: String(l._id),
    title: l.title,
    price: l.price,
    condition: l.condition,
    location: l.location,
    category: l.categoryId?.name || "",
    seller: l.sellerId?.businessName || l.sellerId?.name || "Verified Seller",
    description: (l.description || "").slice(0, 160),
    url: `/listings/${l._id}`,
  }));

  return { matchedListings, categories, faq: intent.faq, filters: intent };
}

export function buildFallbackReply(message: string, context: AssistantContext): string {
  const faqText = context.faq.map((f) => `${f.topic.toUpperCase()}: ${f.answer}`).join("\n\n");
  const listingText = context.matchedListings.length
    ? `Here are ${context.matchedListings.length} matching listing${context.matchedListings.length > 1 ? "s" : ""} currently on Bechedaw:\n` +
      context.matchedListings
        .map((l, i) => `${i + 1}. ${l.title} — BDT ${l.price.toLocaleString("en-BD")} (${l.condition}, ${l.location}) → ${l.url}`)
        .join("\n")
    : "";

  const noListingsText = faqText
    ? ""
    : "I couldn't find any approved listings matching that request right now. Try broadening your budget, location, or keywords, or browse the Categories page.";

  const categoryText =
    /categor/i.test(message) && context.categories.length
      ? `Available categories: ${context.categories.map((c) => c.name).join(", ")}.`
      : "";

  return [faqText, context.matchedListings.length ? listingText : noListingsText, categoryText]
    .filter(Boolean)
    .join("\n\n");
}

export async function askGemini(message: string, context: AssistantContext): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });
  const interaction = await ai.interactions.create({
    model: env.geminiModel,
    system_instruction: SYSTEM_PROMPT,
    input: `User message: ${message}\n\nPlatform context (JSON):\n${JSON.stringify({
      matchedListings: context.matchedListings,
      categories: context.categories.map(({ name, description }) => ({ name, description })),
      platformFaq: context.faq,
    })}`,
    generation_config: { max_output_tokens: 700 },
  });

  const reply = interaction.output_text?.trim();
  if (!reply) throw new Error("Empty Gemini response");
  return reply;
}
