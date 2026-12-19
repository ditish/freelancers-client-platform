import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { askChatbot, toggleChatbot } from "../redux/chatbotSlice";

export default function ChatbotWidget() {
  const dispatch = useDispatch();
  const { messages, isOpen, isTyping } = useSelector((s) => s.chatbot);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, isTyping]);

  const send = (text) => {
    const t = text.trim();
    if (!t) return;
    dispatch(askChatbot(t));
    setInput("");
  };

  return (
    <>
      <button
        onClick={() => dispatch(toggleChatbot())}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-indigo-600 text-white shadow-lg"
      >
        💬
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 flex h-112 w-80 flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
          <div className="bg-indigo-600 p-3 font-semibold text-white">Assistant</div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {messages.map((m) => (
              <div key={m.id} className={m.from === "user" ? "text-right" : "text-left"}>
                <span className={`inline-block max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                  m.from === "user" ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-800"}`}>
                  {m.text}
                </span>
                {m.quickReplies && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {m.quickReplies.map((q) => (
                      <button key={q} onClick={() => send(q)}
                        className="rounded-full border border-indigo-300 px-2 py-1 text-xs text-indigo-600">
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {isTyping && <div className="text-xs text-gray-400">Typing…</div>}
            <div ref={endRef} />
          </div>

          <div className="flex border-t p-2">
            <input value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
              className="flex-1 px-2 text-sm outline-none" placeholder="Ask something..." />
            <button onClick={() => send(input)} className="text-sm text-indigo-600">Send</button>
          </div>
        </div>
      )}
    </>
  );
}