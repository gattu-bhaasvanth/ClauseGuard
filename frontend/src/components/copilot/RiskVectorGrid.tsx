"use client";

import React from "react";
import { RiskVectorItem } from "@/types/copilot";
import { AlertTriangle, ShieldAlert, Clock, Maximize2, FileCheck2 } from "lucide-react";
import { TiltCard } from "@/components/motion/TiltCard";

interface RiskVectorGridProps {
  riskVectors: RiskVectorItem[];
  onSelectVector?: (vectorId: string) => void;
}

const VECTOR_ICONS: Record<string, React.ReactNode> = {
  financial_exposure: <AlertTriangle className="w-5 h-5 text-[#B91C1C]" />,
  contractual_asymmetry: <ShieldAlert className="w-5 h-5 text-[#B91C1C]" />,
  timeline_delivery: <Clock className="w-5 h-5 text-[#B45309]" />,
  dimensional_variance: <Maximize2 className="w-5 h-5 text-[#B45309]" />,
  document_completeness: <FileCheck2 className="w-5 h-5 text-[#14532D]" />,
};

const PLAIN_VECTOR_NAMES: Record<string, string> = {
  financial_exposure: "Money & Forfeiture Risk",
  contractual_asymmetry: "Unfair Penalty Clauses",
  timeline_delivery: "Possession Delay Risk",
  dimensional_variance: "Carpet Area Mismatch",
  document_completeness: "Missing Documents",
};

const SEVERITY_COLORS: Record<string, { badge: string; border: string }> = {
  CRITICAL: {
    badge: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
    border: "border-[#FECACA]",
  },
  HIGH: {
    badge: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
    border: "border-[#FECACA]",
  },
  MEDIUM: {
    badge: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
    border: "border-[#FDE68A]",
  },
  LOW: {
    badge: "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]",
    border: "border-[#BBF7D0]",
  },
};

export const RiskVectorGrid: React.FC<RiskVectorGridProps> = ({
  riskVectors,
  onSelectVector,
}) => {
  const vectors = riskVectors || [];

  if (vectors.length === 0) {
    return (
      <div className="p-4 rounded-xl bg-white border border-[#E7E5DF] shadow-paper text-center text-xs text-[#57534E]">
        No major risks flagged across these review areas.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
      {vectors.map((v) => {
        const colors = SEVERITY_COLORS[v.riskLevel] || SEVERITY_COLORS.MEDIUM;
        const icon = VECTOR_ICONS[v.id] || <AlertTriangle className="w-5 h-5 text-[#B45309]" />;
        const displayName = PLAIN_VECTOR_NAMES[v.id] || v.name;

        return (
          <TiltCard key={v.id} maxTilt={3} className={`h-full ${colors.border}`}>
            <div
              onClick={() => onSelectVector?.(v.id)}
              className="flex flex-col justify-between p-4 h-full cursor-pointer group"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectVector?.(v.id);
                }
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="p-2 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF] group-hover:scale-105 transition-transform">
                    {icon}
                  </div>
                  <span
                    className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${colors.badge}`}
                  >
                    {v.riskLevel}
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-[#1C1917] mb-1.5 leading-snug group-hover:text-[#14532D] transition-colors">
                  {displayName}
                </h4>
                <p className="text-xs text-[#57534E] leading-relaxed line-clamp-3">
                  {v.primaryConcern}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E7E5DF]">
                {v.quantifiedStat && (
                  <div className="text-[11px] font-mono text-[#1C1917] bg-[#F9F8F5] px-2 py-1 rounded border border-[#E7E5DF] mb-2 truncate">
                    {v.quantifiedStat}
                  </div>
                )}
                <div className="flex items-center justify-between text-xs text-[#57534E]">
                  <span>Safety Score</span>
                  <span className="font-mono font-semibold text-[#1C1917]">
                    {v.score}/100
                  </span>
                </div>
                <div className="w-full bg-[#F4F2EC] h-1.5 rounded-full overflow-hidden mt-1.5 border border-[#E7E5DF]/70">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      v.score >= 70
                        ? "bg-[#15803D]"
                        : v.score >= 50
                        ? "bg-[#B45309]"
                        : "bg-[#B91C1C]"
                    }`}
                    style={{ width: `${Math.max(8, v.score)}%` }}
                  />
                </div>
              </div>
            </div>
          </TiltCard>
        );
      })}
    </div>
  );
};
