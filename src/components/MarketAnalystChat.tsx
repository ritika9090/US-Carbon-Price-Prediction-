import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { Send, User, Bot, Sparkles, Loader2, RefreshCw } from "lucide-react";

const PRESETS = [
  "CA-WA Market Linkage plans?",
  "Why is Washington WCA volatile?",
  "RGGI target cap adjustments 2030?",
  "What counts as premium VCM credits?"
];

export default function MarketAnalystChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init-message",
      role: "assistant",
      content: "Hello! I am your US Carbon Markets & Climate Economics Advisor. I inspect emissions caps, Western Climate Initiative (WCI) auctions, Washington CCA revisions, RGGI power quotas, and Voluntary Carbon Offsets. Ask me any quantitative or policy questions regarding US carbon markets.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setUserInput("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      if (!response.ok) {
        throw new Error("Failed to consult carbon market advisor.");
      }

      const data = await response.json();
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: "assistant",
        content: data.content || "I am currently compiling recent state-by-state data. Please ask again in a moment.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: "assistant",
        content: "Warning: Unable to fetch live model research. (Is your server running or API key set up? Fallback advice available!) No worries, I highly recommend checking out compliance policies directly via the Regional Directory tab.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePresetClick = (preset: string) => {
    handleSendMessage(preset);
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: `init-${Date.now()}`,
        role: "assistant",
        content: "Advisor console refreshed. Let me know if you would like me to compile details regarding CA AB32, WA CCA I-2117 ballots, Northeast auctions, or voluntary project additions.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="bg-white border border-[#DDE2E5] rounded-xl p-5 flex flex-col h-[500px]" id="market-analyst-chat">
      <div className="flex items-center justify-between border-b border-[#DDE2E5] pb-3 mb-3">
        <div className="flex items-center gap-2.5">
          <Bot className="w-5 h-5 text-[#0D9488]" />
          <div>
            <h2 className="text-sm font-bold text-[#1A1C1E] uppercase tracking-tight">Interactive US Policy Advisor</h2>
            <p className="text-[10px] text-[#6B7280] font-bold uppercase">Climate Tech Expert Agent Console</p>
          </div>
        </div>
        <button
          id="btn-clear-chat"
          onClick={handleClearHistory}
          title="Reset conversation"
          className="text-[#4A4C50] hover:bg-[#E2E8F0] transition-colors bg-[#F1F3F5] p-1.5 rounded border border-[#DDE2E5] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 text-xs select-text">
        {messages.map((m) => (
          <div
            key={m.id}
            id={m.id}
            className={`flex gap-3 max-w-[90%] ${
              m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            <div
              className={`w-7 h-7 rounded-sm flex items-center justify-center flex-shrink-0 border ${
                m.role === "user"
                  ? "bg-[#CCFBF1] border-[#99F6E4] text-[#0F766E]"
                  : "bg-blue-50 border-blue-200 text-blue-700"
              }`}
            >
              {m.role === "user" ? <User className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5" />}
            </div>

            <div
              className={`p-3 rounded-lg leading-relaxed ${
                m.role === "user"
                  ? "bg-[#F1F3F5] text-[#1A1C1E] border border-[#DDE2E5]"
                  : "bg-white text-[#1A1C1E] border border-[#DDE2E5]"
              }`}
            >
              {/* Process markdown-like lines simply */}
              <div className="space-y-1 text-xs whitespace-pre-wrap">
                {m.content}
              </div>
              <span className="text-[9px] text-[#6B7280] font-mono mt-2 block text-right">
                {m.timestamp}
              </span>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3 max-w-[90%]">
            <div className="w-7 h-7 rounded-sm flex items-center justify-center bg-[#CCFBF1] border-[#99F6E4] text-[#0D9488]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            </div>
            <div className="bg-white text-[#6B7280] p-3 rounded-lg leading-relaxed border border-[#DDE2E5] italic">
              Analyzing legislative data and compiling charts...
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Preset pills */}
      <div className="mt-3">
        <span className="text-[10px] text-[#6B7280] block mb-1.5 font-bold uppercase">Suggested Questions:</span>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              id={`preset-btn-${preset.replace(/\s+/g, '-').slice(0, 15)}`}
              onClick={() => handlePresetClick(preset)}
              disabled={isLoading}
              className="bg-[#F1F3F5] border border-[#DDE2E5] hover:bg-[#E2E8F0] disabled:opacity-50 text-[10px] text-[#4A4C50] px-2 py-1 rounded transition-colors cursor-pointer font-semibold"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Text form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(userInput);
        }}
        className="flex gap-2 mt-3.5 pt-3 border-t border-[#DDE2E5]"
      >
        <input
          id="chat-user-input"
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          disabled={isLoading}
          placeholder="Ask expert Carbon Analyst regarding US policy, WCI, caps..."
          className="flex-1 bg-[#F8FAFB] border border-[#DDE2E5] rounded-lg p-2 text-xs text-[#1A1C1E] placeholder-[#94A3B8] focus:ring-1 focus:ring-[#0D9488] focus:outline-none"
        />
        <button
          id="chat-send-btn"
          type="submit"
          disabled={isLoading || !userInput.trim()}
          className="bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-40 text-white rounded-lg px-3.5 flex items-center justify-center transition-colors cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
