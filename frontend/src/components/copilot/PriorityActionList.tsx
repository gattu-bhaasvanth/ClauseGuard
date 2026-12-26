"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PriorityActionItem } from "@/types/copilot";
import { CheckCircle2, ChevronRight } from "lucide-react";

interface PriorityActionListProps {
  actions: PriorityActionItem[];
  onSelectAction?: (action: PriorityActionItem) => void;
}

const CATEGORY_LABELS: Record<string, { label: string; style: string }> = {
  NEGOTIATION: { label: "Negotiate Clause", style: "bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]" },
  DOCUMENT_REQUEST: { label: "Request Document", style: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]" },
  LEGAL_REVIEW: { label: "Legal Check", style: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]" },
  PAYMENT_HOLD: { label: "Hold Payment", style: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]" },
};

const SEVERITY_BADGES: Record<string, string> = {
  CRITICAL: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
  HIGH: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
  MEDIUM: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
  LOW: "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]",
};

const SEVERITY_RANK: Record<string, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

function getDedupeKey(act: PriorityActionItem): string {
  const combined = `${act.title} ${act.description} ${act.recommendedAction}`.toLowerCase();
  if (/earnest\s*money|forfeit/i.test(combined)) return "rule:earnest_forfeiture";
  if (/asymmetr|18%\s*p\.?a\.?|₹?\s*5\/?\s*sq\.?\s*ft|delay\s*comp/i.test(combined)) {
    return "rule:delay_penalty_asymmetry";
  }
  if (/possession|handover|grace\s*period/i.test(combined)) return "rule:possession_delay";
  if (/carpet\s*area|area\s*(mismatch|shortfall|reduction|variation)|±\s*\d+%/i.test(combined)) {
    return "rule:carpet_area_mismatch";
  }
  if (/unilateral\s*(alter|modif|layout|plan)/i.test(combined)) return "rule:unilateral_alteration";

  const normTitle = act.title
    .toLowerCase()
    .replace(/clause\s*\d+(?:\.\d+)?/gi, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return `${act.category}|${normTitle}`;
}

function deduplicateActions(items: PriorityActionItem[]): PriorityActionItem[] {
  const grouped = new Map<string, PriorityActionItem & { _clauses: string[]; _count: number }>();

  for (const act of items) {
    const key = getDedupeKey(act);
    const existing = grouped.get(key);
    const ref = act.clauseReference?.trim();

    if (!existing) {
      grouped.set(key, {
        ...act,
        _clauses: ref ? [ref] : [],
        _count: 1,
      });
    } else {
      existing._count += 1;
      if (ref && !existing._clauses.includes(ref)) {
        existing._clauses.push(ref);
      }
      if ((SEVERITY_RANK[act.severity] || 0) > (SEVERITY_RANK[existing.severity] || 0)) {
        existing.severity = act.severity;
      }
    }
  }

  return Array.from(grouped.values()).map(({ _clauses, _count, ...rest }) => ({
    ...rest,
    clauseReference:
      _clauses.length > 0
        ? _clauses.slice(0, 2).join(", ") + (_clauses.length > 2 ? ` (+${_clauses.length - 2} more)` : "")
        : rest.clauseReference,
  }));
}

export const PriorityActionList: React.FC<PriorityActionListProps> = ({
  actions,
  onSelectAction,
}) => {
  const actionItems = deduplicateActions(actions || []);
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="rounded-xl bg-white border border-[#E7E5DF] p-5 shadow-paper">
      <div className="flex items-center justify-between pb-4 border-b border-[#E7E5DF] mb-4">
        <div>
          <h3 className="text-base font-semibold text-[#1C1917]">
            Priority Action Items Before You Sign
          </h3>
          <p className="text-xs text-[#57534E] mt-0.5">
            Unique issues to clarify or ask the builder to change before signing
          </p>
        </div>
        <span className="text-xs font-mono font-semibold text-[#14532D] bg-[#F0FDF4] px-2.5 py-1 rounded-full border border-[#BBF7D0]">
          {actionItems.length} {actionItems.length === 1 ? "Action Item" : "Action Items"}
        </span>
      </div>

      <div className="space-y-3">
        {actionItems.length === 0 ? (
          <div className="p-4 rounded-xl bg-[#F9F8F5] border border-[#E7E5DF] text-center text-xs text-[#57534E]">
            No priority action items required at this stage. All uploaded documents verified.
          </div>
        ) : (
          actionItems.map((act, index) => {
            const cat = CATEGORY_LABELS[act.category] || {
              label: act.category,
              style: "bg-[#F4F2EC] text-[#57534E] border-[#E7E5DF]",
            };
            const sev = SEVERITY_BADGES[act.severity] || SEVERITY_BADGES.MEDIUM;

            return (
              <motion.div
                key={act.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.22,
                  delay: shouldReduceMotion ? 0 : Math.min(index * 0.05, 0.3),
                  ease: "easeOut",
                }}
                onClick={() => onSelectAction?.(act)}
                className="p-4 rounded-xl bg-[#F9F8F5] border border-[#E7E5DF] hover:border-[#D6D3CB] hover:bg-white hover:shadow-paper-lift transition-all duration-200 cursor-pointer group"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectAction?.(act);
                  }
                }}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#78716C] mt-0.5">
                      #{index + 1}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${sev}`}>
                          {act.severity}
                        </span>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${cat.style}`}>
                          {cat.label}
                        </span>
                        {act.clauseReference && (
                          <span className="text-[11px] font-mono text-[#57534E] bg-white border border-[#E7E5DF] px-2 py-0.5 rounded">
                            {act.clauseReference}
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-semibold text-[#1C1917] group-hover:text-[#14532D] transition-colors">
                        {act.title}
                      </h4>
                      <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                        {act.description}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 sm:self-center">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] group-hover:translate-x-0.5 transition-transform">
                      <span>See Why</span>
                      <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>

                {/* Recommended Action Box */}
                <div className="mt-3 p-2.5 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-xs text-[#15803D] flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-[#14532D]">What to ask for: </span>
                    <span className="text-[#1C1917]">{act.recommendedAction}</span>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};
