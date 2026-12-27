"use client";
import { useState } from "react";
import { MessageCircle, Send, X, Bot } from "lucide-react";
import api, { getErrorMessage } from "@/lib/api";

type Msg = { role: "user" | "assistant"; text: string };

export default function ChatAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "Hi! I'm Bechedaw Assistant. Tell me what you're looking for (e.g., \"used laptop under 30000 BDT in Dhaka\") and I'll help you find it." },
  ]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setLoading(true);
    try {
      const res = await api.post("/ai/chat", { message: text });
      const reply = res.data?.data?.reply || "Sorry, I couldn't generate a response.";
      setMessages((m) => [...m, { role: "assistant", text: reply }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "assistant", text: getErrorMessage(err, "AI service is unavailable. Please try again.") }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="w-[340px] sm:w-[380px] h-[480px] bg-white rounded-2xl shadow-2xl border border-base-300 flex flex-col overflow-hidden mb-3">
          <div className="bg-brand text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"><Bot size={16} /></div>
              <div>
                <p className="font-semibold text-sm">Bechedaw Assistant</p>
                <p className="text-[11px] text-white/80">Powered by AI • Real listings only</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="btn btn-ghost btn-xs text-white"><X size={16} /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-base-200/50">
            {messages.map((m, i) => (
              <div key={i} className={`chat ${m.role === "user" ? "chat-end" : "chat-start"}`}>
                <div className={`chat-bubble text-sm whitespace-pre-wrap ${m.role === "user" ? "bg-brand text-white" : "bg-white text-neutral border border-base-300"}`}>{m.text}</div>
              </div>
            ))}
            {loading && (
              <div className="chat chat-start">
                <div className="chat-bubble bg-white border border-base-300 text-sm"><span className="loading loading-dots loading-sm"></span></div>
              </div>
            )}
          </div>
          <div className="p-3 border-t border-base-300 bg-white flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask for a product..."
              className="input input-bordered input-sm flex-1"
            />
            <button onClick={send} className="btn btn-sm btn-brand" disabled={loading} aria-label="Send"><Send size={15} /></button>
          </div>
        </div>
      )}
      <button onClick={() => setOpen(!open)} className="btn btn-circle bg-brand text-white border-brand hover:bg-brand-dark shadow-lg w-14 h-14" aria-label="Open chat assistant">
        {open ? <X /> : <MessageCircle />}
      </button>
    </div>
  );
}
