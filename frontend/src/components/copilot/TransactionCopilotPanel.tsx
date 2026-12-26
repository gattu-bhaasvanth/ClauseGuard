"use client";

import React, { useState, useEffect, useRef } from "react";
import { CopilotChatMessage, CopilotCitation } from "@/types/copilot";
import { CopilotMessageList } from "./CopilotMessageList";
import { SuggestedPromptBar } from "./SuggestedPromptBar";
import { queryCopilot } from "@/lib/api";
import { X, Send, Loader2, Bot, Shield, Command } from "lucide-react";
import { openCommandPalette } from "@/lib/commandPaletteStore";

interface TransactionCopilotPanelProps {
  isOpen: boolean;
  onClose: () => void;
  bundleId: string;
  onSelectCitation?: (citation: CopilotCitation) => void;
}

export const TransactionCopilotPanel: React.FC<TransactionCopilotPanelProps> = ({
  isOpen,
  onClose,
  bundleId,
  onSelectCitation,
}) => {
  const [messages, setMessages] = useState<CopilotChatMessage[]>([
    {
      id: "msg-welcome",
      role: "assistant",
      content:
        "Welcome to the **ClauseGuard Transaction Copilot**. I am trained to reason across your entire uploaded transaction bundle with 100% grounded evidence.\n\nAsk me about contractual risks, delay penalties, carpet area measurements, payment milestones, or conflicting dates.",
      timestamp: "Just now",
      intent: "WELCOME",
      grounded: true,
      refused: false,
      suggestedNextQuestions: [
        "What happens if the builder delays handover beyond December 2027?",
        "What are my biggest risks in this transaction?",
        "Are there conflicting dates between the brochure and contract?",
      ],
    },
  ]);
  const [inputQuery, setInputQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = async (queryText?: string) => {
    const q = (queryText !== undefined ? queryText : inputQuery).trim();
    if (!q || isLoading) return;

    const userMsg: CopilotChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: q,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery("");
    setIsLoading(true);

    try {
      const response = await queryCopilot(bundleId, q);

      const botMsg: CopilotChatMessage = {
        id: `bot-${Date.now()}`,
        role: "assistant",
        content: response.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        intent: response.intent,
        grounded: response.grounded,
        refused: response.refused,
        confidence: response.confidence,
        citations: response.citations,
        suggestedNextQuestions: response.suggestedNextQuestions,
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch {
      const errorMsg: CopilotChatMessage = {
        id: `bot-err-${Date.now()}`,
        role: "assistant",
        content:
          "An error occurred while evaluating your question. Please verify your query and try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        grounded: false,
        refused: true,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1917]/40 backdrop-blur-sm transition-opacity duration-300"
      role="dialog"
      aria-modal="true"
      aria-label="Transaction Copilot"
    >
      <div className="w-full max-w-2xl bg-[#F9F8F5] border-l border-[#E7E5DF] h-full flex flex-col shadow-paper-deep animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#E7E5DF] bg-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
              <Bot className="w-5 h-5 text-[#14532D]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-[#1C1917]">
                  Transaction Copilot
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] font-semibold">
                  Grounded Mode
                </span>
              </div>
              <p className="text-xs text-[#57534E]">
                Multi-document synthesis &amp; statutory verification for {bundleId}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => openCommandPalette()}
              data-testid="copilot-command-palette-btn"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F4F2EC] hover:bg-[#EDEAE2] text-[#1C1917] border border-[#E7E5DF] text-xs font-medium transition-colors"
              title="Open Command Palette (⌘K)"
            >
              <Command className="w-3.5 h-3.5 text-[#14532D]" />
              <span>Palette</span>
              <kbd className="text-[10px] font-mono text-[#57534E] bg-white px-1 py-0.2 rounded border border-[#E7E5DF]">
                ⌘K
              </kbd>
            </button>
            <kbd className="hidden sm:inline-block text-[10px] text-[#57534E] bg-[#F4F2EC] px-2 py-1 rounded border border-[#E7E5DF] font-mono">
              ESC
            </kbd>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-[#F4F2EC] text-[#57534E] hover:text-[#1C1917] transition-colors"
              aria-label="Close Copilot"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages Body */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
          <CopilotMessageList
            messages={messages}
            onSelectCitation={onSelectCitation}
            onSelectSuggestedPrompt={(p) => handleSubmit(p)}
          />

          {isLoading && (
            <div className="flex justify-start">
              <div className="max-w-[80%] rounded-2xl bg-white border border-[#E7E5DF] shadow-paper p-4 text-xs text-[#57534E] flex items-center gap-3">
                <Loader2 className="w-4 h-4 text-[#14532D] animate-spin" />
                <span>Scanning document chunks &amp; synthesizing grounded citations...</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Input Area */}
        <div className="p-4 border-t border-[#E7E5DF] bg-white">
          <SuggestedPromptBar
            onSelectPrompt={(p) => handleSubmit(p)}
            disabled={isLoading}
          />

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="flex items-center gap-2 mt-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Ask a question about this property transaction..."
              disabled={isLoading}
              className="flex-1 bg-[#F9F8F5] border border-[#E7E5DF] rounded-xl px-4 py-2.5 text-sm text-[#1C1917] placeholder-[#78716C] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] disabled:opacity-50 transition-colors"
            />
            <button
              type="submit"
              disabled={!inputQuery.trim() || isLoading}
              className="px-4 py-2.5 rounded-xl bg-[#14532D] hover:bg-[#0F3F22] text-white font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 shadow-sm"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">Ask</span>
            </button>
          </form>

          <div className="mt-2 flex items-center justify-between text-[11px] text-[#78716C]">
            <span className="flex items-center gap-1 text-[#15803D] font-medium">
              <Shield className="w-3 h-3" />
              100% Offline FastEmbed Embeddings
            </span>
            <span>Press Enter to send</span>
          </div>
        </div>
      </div>
    </div>
  );
};
