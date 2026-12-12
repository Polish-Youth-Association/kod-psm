"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { useUser } from "./userContext";
import { wixApi } from "@/lib/wixApi";
import { IconSparkles } from "./icons";
import { errorMessage } from "@/lib/errors";

const CONTEXT_WINDOW = 16_384;

function estimateTokens(messages: { text: string }[], input: string) {
  const chars = messages.reduce((sum, m) => sum + m.text.length, 0) + input.length;
  return Math.round(chars / 4);
}

export function AiSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { messages, setMessages } = useUser();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const contextPct = useMemo(() => {
    const tokens = estimateTokens(messages, input);
    return Math.min(100, Math.round((tokens / CONTEXT_WINDOW) * 100));
  }, [messages, input]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function send() {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { id: `msg_${Date.now()}`, role: "user" as const, text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const history = messages.map((m) => ({ role: m.role, text: m.text }));
      const json = await wixApi.chat(history, text);
      if (!json.ok) throw new Error(json.error ?? "Unknown error");
      setMessages((prev) => [
        ...prev,
        { id: `msg_${Date.now()}`, role: "model" as const, text: json.reply ?? "" },
      ]);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <>
      {/* Sidebar panel */}
      <aside className="h-full w-full sm:w-[420px] bg-white/95 backdrop-blur-xl border-l border-black/[0.06] shadow-2xl lg:shadow-none flex flex-col">
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-black/[0.06] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-red to-brand-rose text-white flex items-center justify-center shadow-glow">
              <IconSparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-brand-ink text-sm">PSM Assistant</p>
              <p className="text-xs text-brand-gray">GPT-OSS 120B · web search</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <button
                onClick={() => { setMessages([]); setError(null); }}
                className="px-2.5 py-1 rounded-lg border border-brand-border text-xs text-brand-gray hover:bg-gray-50 hover:text-brand-dark transition-colors"
              >
                Clear
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-brand-gray hover:bg-gray-100 hover:text-brand-dark transition-colors"
              aria-label="Close assistant"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M12 4L4 12M4 4l8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto flex flex-col gap-3 px-4 py-4">
          {messages.length === 0 && !loading && (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-brand-gray text-sm text-center px-6">
                Ask anything about PSM operations, onboarding, events, or volunteers.
              </p>
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex chat-message-in ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={[
                  "max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed transition-shadow duration-200",
                  m.role === "user"
                    ? "bg-gradient-to-br from-brand-red to-brand-rose text-white rounded-br-md whitespace-pre-wrap shadow-glow"
                    : "bg-white border border-black/[0.06] shadow-card text-brand-dark rounded-bl-md",
                ].join(" ")}
              >
                {m.role === "user" ? m.text : (
                  <ReactMarkdown
                    components={{
                      p: ({ children }) => <p className="mb-1 last:mb-0">{children}</p>,
                      strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                      ul: ({ children }) => <ul className="list-disc pl-4 mb-1">{children}</ul>,
                      ol: ({ children }) => <ol className="list-decimal pl-4 mb-1">{children}</ol>,
                      li: ({ children }) => <li className="mb-0.5">{children}</li>,
                    }}
                  >
                    {m.text}
                  </ReactMarkdown>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start chat-message-in">
              <div className="chat-typing bg-white border border-black/[0.06] text-brand-gray px-4 py-3 rounded-2xl rounded-bl-sm text-sm">
                <span className="inline-flex gap-1.5 items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-gray animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-gray animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-gray animate-bounce" style={{ animationDelay: "300ms" }} />
                </span>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Error */}
        {error && (
          <p className="text-xs text-red-600 px-4 pb-2 shrink-0">{error}</p>
        )}

        {/* Input */}
        <div className="shrink-0 mx-4 mb-4 flex gap-2 items-center bg-white border border-gray-200 rounded-2xl shadow-card px-3 py-2.5 focus-within:ring-4 focus-within:ring-brand-red/10 focus-within:border-brand-red transition-colors">
          <span className={`text-xs font-mono shrink-0 ${contextPct >= 90 ? "text-red-500" : contextPct >= 70 ? "text-yellow-500" : "text-brand-gray"}`}>
            {contextPct}%
          </span>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything… (Enter to send)"
            rows={1}
            className="flex-1 resize-none text-sm text-brand-dark bg-transparent focus:outline-none placeholder:text-gray-400 leading-relaxed"
            style={{ maxHeight: "6rem", overflowY: "auto" }}
          />
          <button
            onClick={send}
            disabled={!input.trim() || loading}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-br from-brand-red to-brand-rose text-white text-xs font-semibold shadow-glow active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 shrink-0"
          >
            Send
          </button>
        </div>
      </aside>
    </>
  );
}
