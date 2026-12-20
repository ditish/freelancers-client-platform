
import React from "react";
import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { askChatbot, toggleChatbot } from "../src/features/chatbot/chatbotSlice";

export default function ChatbotWidget() {
  const dispatch = useDispatch();
  const { messages, isOpen, isTyping } = useSelector((s) => s.chatbot);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const send = (text) => {
    const t = text.trim();
    if (!t) return;
    dispatch(askChatbot(t));
    setInput("");
  };

  return (
    <>
      {/* Floating AI Bot Button */}
      <button
        onClick={() => dispatch(toggleChatbot())}
        aria-label={isOpen ? "Close chatbot" : "Open chatbot"}
        className={`fixed bottom-7 right-7 z-50 flex h-[68px] w-[68px] items-center justify-center rounded-[22px] border border-lime-300/40 bg-[#a3e635] text-black shadow-[0_0_30px_rgba(163,230,53,0.25)] transition-all duration-300 hover:scale-110 hover:shadow-[0_0_40px_rgba(163,230,53,0.5)] active:scale-95 ${
          isOpen ? "" : "animate-[botFloat_2.5s_ease-in-out_infinite]"
        }`}
      >
        {isOpen ? (
          <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="m18 6-12 12M6 6l12 12" />
          </svg>
        ) : (
          <svg
            width="38"
            height="38"
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M24 5V9" />
            <circle cx="24" cy="4" r="2" fill="currentColor" />
            <rect x="7" y="11" width="34" height="27" rx="9" />
            <circle cx="17" cy="23" r="3" fill="currentColor" />
            <circle cx="31" cy="23" r="3" fill="currentColor" />
            <path d="M17 31h14" />
            <path d="M7 22H4M41 22h3" />
          </svg>
        )}
      </button>

      {/* Chatbot Window */}
      {isOpen && (
        <div className="fixed bottom-28 right-4 z-50 flex h-[min(650px,calc(100vh-145px))] w-[min(390px,calc(100vw-32px))] flex-col overflow-hidden rounded-[26px] border border-lime-400/20 bg-[#101010] shadow-[0_20px_80px_rgba(0,0,0,0.7)] animate-[botEnter_0.3s_ease-out]">

          {/* Header */}
          <div className="relative overflow-hidden border-b border-white/5 bg-[#171717] px-5 py-5">

            <div className="absolute -right-10 -top-16 h-40 w-40 rounded-full bg-lime-400/10 blur-3xl" />

            <div className="relative flex items-center justify-between">

              <div className="flex items-center gap-3">

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-lime-400/30 bg-lime-400/10 text-lime-400">
                  <svg width="30" height="30" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M24 5V9" />
                    <circle cx="24" cy="4" r="2" fill="currentColor" />
                    <rect x="7" y="11" width="34" height="27" rx="9" />
                    <circle cx="17" cy="23" r="3" fill="currentColor" />
                    <circle cx="31" cy="23" r="3" fill="currentColor" />
                    <path d="M17 31h14" />
                  </svg>
                </div>

                <div>
                  <h2 className="text-lg font-bold tracking-wide text-white">
                    AI Assistant
                  </h2>
                  <div className="mt-1 flex items-center gap-2 text-xs text-gray-400">
                    <span className="h-2 w-2 rounded-full bg-lime-400 shadow-[0_0_8px_#a3e635]" />
                    Online · Ready to help
                  </div>
                </div>
              </div>

              <button
                onClick={() => dispatch(toggleChatbot())}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-gray-400 transition hover:border-lime-400/30 hover:text-lime-400"
              >
                ✕
              </button>
            </div>

            <p className="relative mt-4 text-xs text-gray-400">
              Your intelligent assistant. Ask me anything.
            </p>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-5 overflow-y-auto bg-[#0b0b0b] p-4">

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex items-end gap-2 ${
                  m.from === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {m.from !== "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-lime-400/20 bg-[#1c1c1c] text-lime-400">
                    <span className="text-xs font-bold">AI</span>
                  </div>
                )}

                <div className="max-w-[82%]">
                  <span
                    className={`block rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      m.from === "user"
                        ? "rounded-br-sm bg-[#a3e635] font-medium text-black"
                        : "rounded-bl-sm border border-white/5 bg-[#1c1c1c] text-gray-200"
                    }`}
                  >
                    {m.text}
                  </span>

                  {m.quickReplies && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {m.quickReplies.map((q) => (
                        <button
                          key={q}
                          onClick={() => send(q)}
                          className="rounded-full border border-lime-400/30 bg-[#171717] px-3 py-2 text-xs text-lime-400 transition hover:bg-lime-400 hover:text-black"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2">
                <div className="rounded-xl bg-[#1c1c1c] px-3 py-2 text-xs font-bold text-lime-400">
                  AI
                </div>
                <div className="flex gap-1 rounded-xl border border-white/5 bg-[#1c1c1c] px-4 py-3">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-lime-400" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-lime-400 [animation-delay:150ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-lime-400 [animation-delay:300ms]" />
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Input */}
          <div className="border-t border-white/5 bg-[#141414] p-4">

            <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#202020] px-3 py-2 transition focus-within:border-lime-400/60 focus-within:ring-2 focus-within:ring-lime-400/10">

              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send(input)}
                className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-gray-500"
                placeholder="Message AI Assistant..."
              />

              <button
                onClick={() => send(input)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#a3e635] text-black transition hover:scale-105 hover:bg-[#bef264] active:scale-95"
                title="Send message"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m22 2-7 20-4-9-9-4Z" />
                  <path d="M22 2 11 13" />
                </svg>
              </button>
            </div>

            <p className="mt-3 text-center text-[10px] text-gray-500">
              Powered by AI Assistant
            </p>
          </div>
        </div>
      )}

      {/* Custom animations */}
      <style>{`
        @keyframes botFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-7px);
          }
        }

        @keyframes botEnter {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </>
  );
}
