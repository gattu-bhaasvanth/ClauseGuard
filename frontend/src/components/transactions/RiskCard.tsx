import React from "react";
import Link from "next/link";
import { FileText, ExternalLink, Lightbulb } from "lucide-react";
import { RiskFinding } from "@/types/transaction";
import { Card } from "@/components/ui/Card";
import { SeverityBadge } from "@/components/shared/SeverityBadge";
import { Button } from "@/components/ui/Button";

interface RiskCardProps {
  risk: RiskFinding;
  transactionId?: string;
}

export function RiskCard({ risk, transactionId = "skyview-a1204" }: RiskCardProps) {
  const { citation } = risk;

  return (
    <Card hover className="p-5">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <SeverityBadge type={risk.severity} />
          <span className="text-xs font-semibold text-[#1C1917]">
            {risk.title}
          </span>
          <span className="text-[10px] text-[#78716C] font-mono">
            [{risk.clauseType}]
          </span>
        </div>

        <Link
          href={`/dashboard/transactions/${transactionId}/analysis?clause=${citation.clauseNumber || ""}`}
        >
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1">
            <span>View Clause</span>
            <ExternalLink className="w-3 h-3" />
          </Button>
        </Link>
      </div>

      {/* Impact summary */}
      <p className="text-xs font-semibold text-[#B91C1C] mb-2">
        {risk.impact}
      </p>

      {/* Explanation */}
      <p className="text-xs text-[#57534E] mb-4 leading-relaxed">
        {risk.explanation}
      </p>

      {/* Citation Box */}
      <div className="rounded-lg bg-[#F9F8F5] p-3 border border-[#E7E5DF] mb-3 text-xs">
        <div className="flex items-center justify-between text-[11px] text-[#57534E] mb-1.5 font-medium">
          <span className="flex items-center gap-1.5 text-[#1C1917] truncate">
            <FileText className="w-3.5 h-3.5 text-[#78716C] flex-shrink-0" />
            <span className="truncate">{citation.documentName}</span>
          </span>
          <span className="font-mono text-[#78716C] text-[10px]">
            {citation.clauseNumber} • Page {citation.pageNumber}
          </span>
        </div>

        <blockquote className="text-[11px] text-[#57534E] italic border-l-2 border-[#D6D3CB] pl-2.5 my-1 leading-relaxed">
          &ldquo;{citation.excerpt}&rdquo;
        </blockquote>
      </div>

      {/* Recommendation informational Note */}
      {risk.recommendationNote && (
        <div className="flex items-start gap-2 p-2.5 rounded-md bg-[#FFFBEB] border border-[#FDE68A] text-[11px] text-[#57534E] leading-normal">
          <Lightbulb className="w-3.5 h-3.5 text-[#B45309] flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[#B45309]">Informational Note: </span>
            <span>{risk.recommendationNote}</span>
          </div>
        </div>
      )}
    </Card>
  );
}
