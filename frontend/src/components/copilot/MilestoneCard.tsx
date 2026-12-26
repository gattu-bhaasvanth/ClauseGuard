"use client";

import React from "react";
import { TimelineEvent, DateCertaintyType } from "@/types/copilot";
import { Calendar, AlertCircle, FileText, CheckCircle2, Clock, HelpCircle } from "lucide-react";

interface MilestoneCardProps {
  event: TimelineEvent;
  onInspectDocument?: (docName: string, pageNumber?: number) => void;
}

const CERTAINTY_STYLES: Record<DateCertaintyType, { label: string; badge: string }> = {
  CONTRACTUAL: {
    label: "Contractual",
    badge: "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]",
  },
  INFERRED: {
    label: "Inferred / Buffer",
    badge: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
  },
  MARKETING: {
    label: "Marketing Claim",
    badge: "bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]",
  },
  CONFLICTING: {
    label: "Conflicting",
    badge: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
  },
  UNCERTAIN: {
    label: "Conditional Milestone",
    badge: "bg-[#F4F2EC] text-[#57534E] border-[#E7E5DF]",
  },
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  PAST: <CheckCircle2 className="w-4 h-4 text-[#15803D]" />,
  UPCOMING: <Clock className="w-4 h-4 text-[#B45309]" />,
  TENTATIVE: <HelpCircle className="w-4 h-4 text-[#78716C]" />,
};

export const MilestoneCard: React.FC<MilestoneCardProps> = ({
  event,
  onInspectDocument,
}) => {
  const certainty = CERTAINTY_STYLES[event.dateType] || CERTAINTY_STYLES.CONTRACTUAL;
  const statusIcon = STATUS_ICONS[event.status] || STATUS_ICONS.UPCOMING;

  return (
    <div
      className={`p-4 rounded-xl bg-white border shadow-paper transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-paper-lift ${
        event.conflictingDate
          ? "border-[#FDE68A] hover:border-[#F59E0B]"
          : "border-[#E7E5DF] hover:border-[#D6D3CB]"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="mt-0.5">{statusIcon}</div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span
                className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${certainty.badge}`}
              >
                {certainty.label}
              </span>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[#F9F8F5] text-[#57534E] border border-[#E7E5DF]">
                {event.status}
              </span>
              {event.isDerived && (
                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                  Derived
                </span>
              )}
              {event.precision === "YEAR" && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]">
                  Year-Only
                </span>
              )}
              {event.clauseReference && (
                <span className="text-[10px] font-mono text-[#57534E] bg-[#F4F2EC] px-2 py-0.5 rounded">
                  {event.clauseReference}
                </span>
              )}
            </div>

            <h4 className="text-sm font-semibold text-[#1C1917]">
              {event.title}
            </h4>

            <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
              {event.description}
            </p>
          </div>
        </div>

        {/* Date & Obligation Column */}
        <div className="shrink-0 flex sm:flex-col sm:items-end justify-between sm:justify-start gap-1">
          <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-[#1C1917] bg-[#F9F8F5] px-2.5 py-1 rounded border border-[#E7E5DF]">
            <Calendar className="w-3.5 h-3.5 text-[#14532D]" />
            <span>{event.eventDate || "Milestone-Triggered"}</span>
          </div>

          {event.linkedObligationFormatted && (
            <span className="text-xs font-mono text-[#15803D] bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0]">
              Installment: {event.linkedObligationFormatted}
            </span>
          )}
        </div>
      </div>

      {/* Conflict Warning Box */}
      {event.conflictingDate && (
        <div className="mt-3 p-2.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#57534E] flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[#B45309]">Date Conflict: </span>
            <span>
              {event.conflictDetails ||
                `Contradicts milestone date (${event.conflictingDate}) in transaction documents.`}
            </span>
          </div>
        </div>
      )}

      {/* Citation Tag */}
      {event.documentName && (
        <div className="mt-3 pt-2 border-t border-[#E7E5DF] flex items-center justify-between text-[11px] text-[#57534E]">
          <div className="flex items-center gap-1.5 truncate">
            <FileText className="w-3 h-3 text-[#78716C] shrink-0" />
            <span className="truncate">{event.documentName}</span>
            {event.pageNumber && <span>(Page {event.pageNumber})</span>}
          </div>
          {onInspectDocument && (
            <button
              onClick={() => onInspectDocument(event.documentName!, event.pageNumber)}
              className="text-[#14532D] hover:text-[#0F3F22] font-semibold shrink-0 ml-2"
            >
              View Source →
            </button>
          )}
        </div>
      )}
    </div>
  );
};
