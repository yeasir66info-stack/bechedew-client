"use client";

import { useEffect, useRef, useState } from "react";
import { getAuthToken } from "@/lib/api";

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "হ্যালো! Bechedaw.com সম্পর্কে কী জানতে চান?",
    },
  ]);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function handleSubmit(event) {
    event.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;

    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const token = getAuthToken?.() || localStorage.getItem("bechedaw_token");
      const headers = { "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const response = await fetch("/api/chat", {
        method: "POST",
        headers,
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");

      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request পাঠানো যায়নি।");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {isOpen && (
        <section className="fixed bottom-20 right-4 z-50 flex h-[min(520px,75vh)] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#e5e2dc] bg-white shadow-xl">
          <div className="flex items-center justify-between bg-[#14211d] px-4 py-3 text-white">
            <div>
              <h3 className="font-semibold">Bechedaw Assistant</h3>
              <p className="text-xs text-[#c6cec9]">Ask about listings &amp; rules</p>
            </div>
            <button type="button" onClick={() => setIsOpen(false)}>
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-3">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3 py-2 text-sm ${
                  message.role === "user"
                    ? "ml-auto bg-[#0f766e] text-white"
                    : "bg-[#faf8f5] text-[#14211d]"
                }`}
              >
                {message.content}
              </div>
            ))}
            {isLoading && <p className="text-sm text-[#52605b]">উত্তর তৈরি হচ্ছে...</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSubmit} className="flex gap-2 border-t border-[#e5e2dc] p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="আপনার প্রশ্ন লিখুন..."
              className="min-w-0 flex-1 rounded-lg border border-[#e5e2dc] px-3 py-2 text-sm outline-none focus:border-[#0f766e]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="rounded-lg bg-[#0f766e] px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {isLoading ? "..." : "Send"}
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className="fixed bottom-4 right-4 z-50 rounded-full bg-[#0f766e] px-5 py-3 text-sm font-semibold text-white shadow-lg"
      >
        {isOpen ? "Close Chat" : "Chat with us"}
      </button>
    </>
  );
}