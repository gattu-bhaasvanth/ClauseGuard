"use client";

import React from "react";
import { CopilotChatMessage, CopilotCitation } from "@/types/copilot";
import { ShieldCheck, AlertCircle, FileText, Sparkles, User } from "lucide-react";

interface CopilotMessageListProps {
  messages: CopilotChatMessage[];
  onSelectCitation?: (citation: CopilotCitation) => void;
  onSelectSuggestedPrompt?: (prompt: string) => void;
}

export const CopilotMessageList: React.FC<CopilotMessageListProps> = ({
  messages,
  onSelectCitation,
  onSelectSuggestedPrompt,
}) => {
  return (
    <div className="space-y-4">
      {messages.map((m) => {
        const isUser = m.role === "user";

        if (isUser) {
          return (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl bg-[#14532D] px-4 py-3 text-sm text-white shadow-paper">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#BBF7D0] mb-1 justify-end">
                  <User className="w-3 h-3" />
                  <span>{m.timestamp}</span>
                </div>
                <p className="whitespace-pre-wrap">{m.content}</p>
              </div>
            </div>
          );
        }

        return (
          <div key={m.id} className="flex justify-start">
            <div className="max-w-[92%] rounded-2xl bg-white border border-[#E7E5DF] p-4 text-sm text-[#1C1917] shadow-paper">
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#E7E5DF] text-xs">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-[#F0FDF4] border border-[#BBF7D0]">
                    <Sparkles className="w-3.5 h-3.5 text-[#14532D]" />
                  </div>
                  <span className="font-semibold text-[#1C1917]">ClauseGuard Copilot</span>
                  {m.intent && (
                    <span className="font-mono text-[10px] bg-[#F4F2EC] text-[#57534E] px-2 py-0.5 rounded border border-[#E7E5DF]">
                      {m.intent}
                    </span>
                  )}
                </div>

                {m.refused ? (
                  <span className="flex items-center gap-1 text-[11px] font-medium text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded border border-[#FDE68A]">
                    <AlertCircle className="w-3 h-3" />
                    <span>Evidence Refusal</span>
                  </span>
                ) : m.grounded ? (
                  <span className="flex items-center gap-1 text-[11px] font-medium text-[#15803D] bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0]">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Grounded in Evidence</span>
                  </span>
                ) : null}
              </div>

              {/* Main Content */}
              <div className="max-w-none text-[#57534E] leading-relaxed space-y-2 whitespace-pre-wrap text-[13px]">
                {m.content}
              </div>

              {/* Citations Section */}
              {m.citations && m.citations.length > 0 && (
                <div className="mt-4 pt-3 border-t border-[#E7E5DF]">
                  <div className="text-[11px] uppercase tracking-wider font-mono text-[#78716C] mb-2 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#14532D]" />
                    <span>Source Evidence Citations ({m.citations.length}):</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {m.citations.map((c, cIdx) => (
                      <button
                        key={cIdx}
                        onClick={() => onSelectCitation?.(c)}
                        className="text-left text-xs bg-[#F9F8F5] hover:bg-[#F0FDF4] border border-[#E7E5DF] hover:border-[#BBF7D0] hover:-translate-y-0.5 text-[#1C1917] px-3 py-1.5 rounded-lg transition-all duration-200 active:scale-95 group flex items-center gap-2 shadow-sm"
                      >
                        <span className="font-mono text-[10px] text-[#14532D] font-semibold">
                          {c.clauseNumber || `Page ${c.pageNumber}`}
                        </span>
                        <span className="text-[#57534E] text-[11px] truncate max-w-[180px] group-hover:text-[#1C1917] transition-colors">
                          {c.documentName}
                        </span>
                        <span className="text-[#14532D] opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all">
                          ↗
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggested Follow-up Questions */}
              {m.suggestedNextQuestions && m.suggestedNextQuestions.length > 0 && (
                <div className="mt-3.5 pt-2.5 border-t border-[#E7E5DF] flex flex-wrap gap-1.5 items-center">
                  <span className="text-[10px] text-[#78716C] font-mono">Suggested follow-up:</span>
                  {m.suggestedNextQuestions.map((q, qIdx) => (
                    <button
                      key={qIdx}
                      onClick={() => onSelectSuggestedPrompt?.(q)}
                      className="text-[11px] bg-[#F9F8F5] hover:bg-[#F0FDF4] text-[#57534E] hover:text-[#14532D] px-2.5 py-1 rounded border border-[#E7E5DF] hover:border-[#BBF7D0] transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
