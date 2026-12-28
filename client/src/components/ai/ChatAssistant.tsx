"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, MessageCircle, Send, Sparkles, X, AlertCircle, RotateCcw } from "lucide-react";
import api, { getErrorMessage } from "@/lib/api";

type SafeListing = {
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

type SafeCategory = { id: string; name: string; description: string; url: string };

type Msg = {
  role: "user" | "assistant";
  text: string;
  matches?: SafeListing[];
  categories?: SafeCategory[];
  error?: boolean;
};

const SUGGESTIONS = [
  "Used iPhone under 30,000 BDT in Dhaka",
  "What categories are available?",
  "How do payments work?",
  "How do reviews work?",
  "How do I become a seller?",
];

const PATH_SPLIT = /(\/(?:listings|categories)\/[a-f0-9]{24})/gi;
const PATH_TEST = /^\/(?:listings|categories)\/[a-f0-9]{24}$/i;

function renderText(text: string, onNavigate: () => void) {
  return text.split(PATH_SPLIT).map((part, i) =>
    PATH_TEST.test(part) ? (
      <Link key={i} href={part} className="underline font-semibold text-brand-dark hover:text-brand" onClick={onNavigate}>
        view listing
      </Link>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export default function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      text: "Hi! I'm Bechedaw Assistant. Tell me what you're looking for (e.g., \"used iPhone under 30,000 BDT in Dhaka\"), or ask about buying, selling, payments, and reviews. I only recommend real listings from Bechedaw.",
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const send = async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || loading || text.length > 500) return;
    setOpen(true);
    setError(null);
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setLoading(true);
    try {
      const res = await api.post("/ai/chat", { message: text });
      const data = res.data?.data || {};
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: data.reply || "Sorry, I couldn't generate a response. Please try again.",
          matches: Array.isArray(data.matches) ? data.matches : [],
          categories: Array.isArray(data.categories) ? data.categories : [],
        },
      ]);
    } catch (err) {
      const message = getErrorMessage(err, "AI service is unavailable. Please try again.");
      setError(message);
      setMessages((m) => [...m, { role: "assistant", text: message, error: true }]);
    } finally {
      setLoading(false);
    }
  };

  const lastFailed = messages.length > 1 && messages[messages.length - 1]?.error;
  const lastUserText = [...messages].reverse().find((m) => m.role === "user")?.text;

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="w-[340px] sm:w-[390px] h-[min(600px,calc(100vh-7rem))] bg-white rounded-2xl shadow-2xl border border-base-300 flex flex-col overflow-hidden mb-3">
          <div className="bg-brand text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Bot size={16} />
              </div>
              <div>
                <p className="font-semibold text-sm">Bechedaw Assistant</p>
                <p className="text-[11px] text-white/80">Powered by Gemini · Real listings only</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="btn btn-ghost btn-xs text-white"
              aria-label="Close chat assistant"
            >
              <X size={16} />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3 bg-base-200/50">
            {messages.map((m, i) => (
              <div key={i} className={`chat ${m.role === "user" ? "chat-end" : "chat-start"}`}>
                <div
                  className={`chat-bubble text-sm whitespace-pre-wrap max-w-[92%] ${
                    m.role === "user"
                      ? "bg-brand text-white"
                      : m.error
                        ? "bg-error/10 text-error border border-error/30"
                        : "bg-white text-neutral border border-base-300"
                  }`}
                >
                  {m.role === "assistant" ? renderText(m.text, () => setOpen(false)) : m.text}
                </div>

                {m.role === "assistant" && !!m.matches?.length && (
                  <div className="space-y-2 mt-2 w-[270px]">
                    {m.matches.slice(0, 3).map((listing) => (
                      <Link
                        key={listing.id}
                        href={`/listings/${listing.id}`}
                        onClick={() => setOpen(false)}
                        className="block rounded-xl bg-white border border-base-300 p-2 hover:border-brand transition-colors"
                      >
                        <p className="text-xs font-semibold text-neutral line-clamp-2">{listing.title}</p>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs font-bold text-brand-dark">
                            BDT {listing.price.toLocaleString("en-BD")}
                          </span>
                          <span className="text-[10px] text-base-content/60 capitalize">
                            {listing.condition} · {listing.location}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {m.role === "assistant" && i === 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2 max-w-[300px]">
                    {SUGGESTIONS.slice(0, 3).map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => send(prompt)}
                        disabled={loading}
                        className="btn btn-xs btn-outline border-brand/40 text-brand-dark hover:bg-brand hover:text-white normal-case text-[11px]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="chat chat-start">
                <div className="chat-bubble bg-white border border-base-300 text-sm flex items-center gap-2">
                  <span className="loading loading-dots loading-sm"></span>
                  <span className="text-xs text-base-content/60">Checking Bechedaw listings...</span>
                </div>
              </div>
            )}
          </div>

          {(error || lastFailed) && lastUserText && (
            <div className="px-3 py-1.5 bg-error/10 border-t border-error/20 flex items-center justify-between text-xs text-error">
              <span className="flex items-center gap-1">
                <AlertCircle size={13} /> Assistant request failed
              </span>
              <button
                onClick={() => send(lastUserText)}
                disabled={loading}
                className="btn btn-ghost btn-xs text-error normal-case"
              >
                <RotateCcw size={12} /> Retry
              </button>
            </div>
          )}

          <div className="p-3 border-t border-base-300 bg-white">
            <div className="flex flex-wrap gap-1 mb-2">
              {SUGGESTIONS.slice(3).map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => send(prompt)}
                  disabled={loading}
                  className="text-[11px] px-2 py-1 rounded-full bg-base-200 hover:bg-brand/10 text-base-content/70 hover:text-brand-dark transition-colors"
                >
                  <Sparkles size={10} className="inline mr-1" />
                  {prompt}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send()}
                maxLength={500}
                placeholder="Ask about products or policies..."
                className="input input-bordered input-sm flex-1"
                aria-label="Message Bechedaw Assistant"
              />
              <button
                onClick={() => send()}
                className="btn btn-sm btn-brand"
                disabled={loading || !input.trim()}
                aria-label="Send"
              >
                <Send size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="btn btn-circle bg-brand text-white border-brand hover:bg-brand-dark shadow-lg w-14 h-14"
        aria-label="Open chat assistant"
      >
        {open ? <X /> : <MessageCircle />}
      </button>
    </div>
  );
}
