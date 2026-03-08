import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles } from "lucide-react";

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

interface ChatPanelProps {
  topic: string;
  messages: ChatMessage[];
  onSubmit: (message: string) => void;
  isRefining: boolean;
}

const ChatPanel: React.FC<ChatPanelProps> = ({
  topic,
  messages,
  onSubmit,
  isRefining,
}) => {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSubmit(input);
      setInput("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl">
      <div className="p-4 border-b border-slate-200">
        <h3 className="font-bold text-slate-800 text-lg">
          Panel de Refinamiento
        </h3>
        <p className="text-sm text-slate-500">
          Conversa para mejorar la simulación de "
          <span className="font-semibold text-indigo-600">{topic}</span>".
        </p>
      </div>

      <div className="flex-grow p-4 space-y-4 overflow-y-auto bg-slate-50/50 min-h-[400px]">
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`flex items-start gap-3 ${msg.role === "user" ? "justify-end" : ""}`}
          >
            {msg.role === "model" && (
              <div className="w-8 h-8 flex-shrink-0 rounded-full bg-indigo-500 text-white flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
            )}
            <div
              className={`max-w-[80%] p-3 rounded-xl ${msg.role === "user" ? "bg-indigo-600 text-white rounded-br-none" : "bg-slate-200 text-slate-800 rounded-bl-none"}`}
            >
              <p className="text-sm" style={{ whiteSpace: "pre-wrap" }}>
                {msg.text}
              </p>
            </div>
          </div>
        ))}
        {isRefining && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 flex-shrink-0 rounded-full bg-indigo-500 text-white flex items-center justify-center">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div className="max-w-[80%] p-3 rounded-xl bg-slate-200 text-slate-800 rounded-bl-none">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-slate-200 bg-white rounded-b-xl">
        <form onSubmit={handleSubmit} className="flex items-center gap-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ej: 'Añade un slider de velocidad...'"
            className="flex-grow p-2 border-2 border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition duration-200 resize-none"
            rows={1}
            disabled={isRefining}
          />
          <button
            type="submit"
            disabled={!input.trim() || isRefining}
            className="flex-shrink-0 w-10 h-10 inline-flex items-center justify-center text-white bg-indigo-600 rounded-full shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPanel;
