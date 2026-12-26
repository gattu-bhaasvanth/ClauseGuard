"use client";

import React from "react";
import { ClauseItem } from "@/types/transaction";
import { SeverityBadge } from "@/components/shared/SeverityBadge";
import { ModelConfidenceBadge } from "@/components/intelligence/ModelConfidenceBadge";
import { cn } from "@/lib/utils";

interface ClauseListProps {
  clauses: ClauseItem[];
  selectedClauseId: string;
  onSelectClause: (clause: ClauseItem) => void;
  onInspectClause?: (clause: ClauseItem) => void;
  className?: string;
}

export function ClauseList({
  clauses,
  selectedClauseId,
  onSelectClause,
  onInspectClause,
  className,
}: ClauseListProps) {
  return (
    <div className={cn("flex flex-col h-full space-y-3", className)}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#1C1917]">
            Detected Clauses &amp; Findings
          </h3>
          <p className="text-xs text-[#57534E]">
            Select a clause to inspect exact evidence in the document viewer
          </p>
        </div>
        <span className="text-[10px] text-[#57534E] font-mono px-2 py-0.5 rounded bg-[#F4F2EC] border border-[#E7E5DF]">
          {clauses.length} items
        </span>
      </div>

      {/* Clause items list */}
      <div className="space-y-2 overflow-y-auto pr-1 flex-1">
        {clauses.map((clause) => {
          const isSelected = selectedClauseId === clause.id;

          return (
            <div
              key={clause.id}
              onClick={() => onSelectClause(clause)}
              className={cn(
                "p-3.5 rounded-lg border text-xs cursor-pointer transition-all duration-150 flex flex-col justify-between gap-2",
                isSelected
                  ? "bg-[#F0FDF4]/80 border-[#14532D] shadow-paper ring-1 ring-[#14532D]/20"
                  : "bg-[#F9F8F5] border-[#E7E5DF] hover:bg-white hover:border-[#D6D3CB]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#1C1917] font-mono">
                  {clause.clauseNumber}
                </span>
                <SeverityBadge
                  type={
                    clause.isRemediated
                      ? "VERIFIED"
                      : clause.status === "RISK"
                      ? clause.severity || "HIGH"
                      : clause.status === "INCONSISTENCY"
                      ? "POTENTIAL_INCONSISTENCY"
                      : clause.status === "REVIEW_REQUIRED"
                      ? "REVIEW_REQUIRED"
                      : "VERIFIED"
                  }
                  label={clause.isRemediated ? "Remediated" : undefined}
                  size="sm"
                />
              </div>

              <div>
                <h4 className="font-medium text-[#1C1917] mb-0.5">
                  {clause.title}
                </h4>
                <p className="text-[11px] text-[#57534E] line-clamp-2 leading-relaxed">
                  {clause.analysisSummary}
                </p>
              </div>

              <div className="flex items-center justify-between text-[10px] text-[#78716C] pt-1 border-t border-[#E7E5DF] gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="truncate">{clause.category}</span>
                  {clause.confidence !== undefined && (
                    <ModelConfidenceBadge
                      confidence={clause.confidence}
                      source={clause.classificationSource}
                      onClick={() => {
                        if (onInspectClause) onInspectClause(clause);
                      }}
                    />
                  )}
                </div>
                <span className="font-mono flex-shrink-0">Page {clause.pageNumber}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
