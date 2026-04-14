import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiMessageCircle, FiX } from "react-icons/fi";
const createWelcomeMessage = (pathname) => {
  if (pathname.startsWith("/chat/")) {
    return "I can help you with premium chat access, message ideas, and connection guidance.";
  }

  if (pathname === "/premium") {
    return "Ask me about plans, pricing, premium chat access, or billing flow.";
  }

  if (pathname === "/connections") {
    return "I can explain why chat is locked, how premium works, and what to do next.";
  }

  return "I am CareerSynk AI. Ask me about membership, chat, connections, or getting started.";
};

const ChatBot = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    { sender: "bot", text: createWelcomeMessage(location.pathname) },
  ]);
  const bottomRef = useRef(null);

  const quickActions = useMemo(
    () => [
      { label: "Premium plans", prompt: "Tell me about premium plans" },
      { label: "Open premium", action: () => navigate("/premium") },
      { label: "View connections", action: () => navigate("/connections") },
      { label: "Support", prompt: "How do I contact support?" },
    ],
    [navigate]
  );

  useEffect(() => {
    setMessages([{ sender: "bot", text: createWelcomeMessage(location.pathname) }]);
  }, [location.pathname]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const getBotResponse = (message) => {
    const text = message.toLowerCase();

    if (text.includes("hello") || text.includes("hi")) {
      return "Hello. I can help with premium upgrades, connections, and chat access.";
    }

    if (text.includes("premium") || text.includes("plan") || text.includes("price")) {
      return "Silver is INR 300 for 3 months. Gold is INR 700 for 6 months. Both users must be premium to unlock direct chat.";
    }

    if (text.includes("chat") || text.includes("connection")) {
      return "Chat opens only after a connection is accepted and both users have premium. If chat is blocked, verify both accounts show premium status.";
    }

    if (text.includes("payment") || text.includes("billing") || text.includes("stripe")) {
      return "Payments are handled with Stripe Checkout. After payment, the app verifies the Stripe session and updates premium status on the server.";
    }

    if (text.includes("support") || text.includes("help")) {
      return "For support, use support@CareerSynk.com and include your account email plus a short description of the issue.";
    }

    return "I can answer questions about premium plans, payments, chat access, and connections. Try asking about premium or chat.";
  };

  const pushConversation = (promptText) => {
    const trimmed = promptText.trim();

    if (!trimmed) {
      return;
    }

    setMessages((current) => [...current, { sender: "user", text: trimmed }]);
    setInput("");
    setIsTyping(true);

    window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        { sender: "bot", text: getBotResponse(trimmed) },
      ]);
      setIsTyping(false);
    }, 450);
  };

  const handleSend = () => {
    pushConversation(input);
  };

  return (
    <>
      {!open && (
        <div className="fixed bottom-6 right-6 z-50">
          <button
            onClick={() => setOpen(true)}
            className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-full shadow-xl hover:scale-110 transition"
            aria-label="Open CareerSynk AI assistant"
          >
            <FiMessageCircle size={24} />
          </button>
        </div>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 w-[22rem] h-[30rem] bg-[#141421] text-white rounded-3xl shadow-2xl z-50 flex flex-col overflow-hidden border border-white/10">
          <div className="flex justify-between items-center px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500">
            <div>
              <p className="font-semibold">CareerSynk AI</p>
              <p className="text-xs text-white/80">Fast help for premium, chat, and connections</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant">
              <FiX size={20} />
            </button>
          </div>

          <div className="px-3 pt-3 flex flex-wrap gap-2 border-b border-white/10 bg-white/5">
            {quickActions.map((quickAction) => (
              <button
                key={quickAction.label}
                onClick={() =>
                  quickAction.action ? quickAction.action() : pushConversation(quickAction.prompt)
                }
                className="mb-3 rounded-full px-3 py-1.5 text-xs bg-white/10 hover:bg-white/20 transition"
              >
                {quickAction.label}
              </button>
            ))}
          </div>

          <div className="flex-1 p-3 overflow-y-auto text-sm space-y-3">
            {messages.map((msg, index) => (
              <div
                key={`${msg.sender}-${index}`}
                className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`px-3 py-2 rounded-2xl max-w-[82%] whitespace-pre-wrap ${
                    msg.sender === "user"
                      ? "bg-purple-500 text-white"
                      : "bg-white/10 border border-white/10 text-gray-100"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="px-3 py-2 rounded-2xl bg-white/10 border border-white/10 text-gray-300">
                  Thinking...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <div className="p-3 border-t border-white/10 flex gap-2">
            <input
              type="text"
              placeholder="Ask CareerSynk AI..."
              className="flex-1 bg-gray-800 px-3 py-2 rounded-lg outline-none text-sm"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
            />
            <button
              onClick={handleSend}
              className="bg-gradient-to-r from-purple-500 to-pink-500 px-4 rounded-lg"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;
