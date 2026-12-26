import React from "react";
import Link from "next/link";
import { FileText, ExternalLink } from "lucide-react";
import { InconsistencyFinding } from "@/types/transaction";
import { Card } from "@/components/ui/Card";
import { SeverityBadge } from "@/components/shared/SeverityBadge";
import { Button } from "@/components/ui/Button";

interface InconsistencyCardProps {
  inconsistency: InconsistencyFinding;
  transactionId?: string;
}

export function InconsistencyCard({
  inconsistency,
  transactionId = "skyview-a1204",
}: InconsistencyCardProps) {
  const { primaryEvidence, secondaryEvidence } = inconsistency;

  return (
    <Card hover className="p-5">
      {/* Header with Type and Severity */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <SeverityBadge type="POTENTIAL_INCONSISTENCY" />
          <span className="text-xs font-semibold text-[#1C1917]">
            {inconsistency.title}
          </span>
          <span className="text-[10px] text-[#78716C] font-mono">
            [{inconsistency.category}]
          </span>
        </div>

        <Link
          href={`/dashboard/transactions/${transactionId}/analysis?clause=${secondaryEvidence.clauseNumber || ""}`}
        >
          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-[#6D28D9] hover:text-[#5B21B6]">
            <span>Inspect in Viewer</span>
            <ExternalLink className="w-3 h-3" />
          </Button>
        </Link>
      </div>

      {/* Description */}
      <p className="text-xs text-[#57534E] mb-4 leading-relaxed">
        {inconsistency.description}
      </p>

      {/* Side-by-Side Evidence Comparison Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
        {/* Document A */}
        <div className="rounded-lg bg-[#F9F8F5] p-3.5 border border-[#E7E5DF] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#57534E] mb-1.5">
              <span className="flex items-center gap-1.5 text-[#1C1917] truncate">
                <FileText className="w-3.5 h-3.5 text-[#78716C] flex-shrink-0" />
                <span className="truncate">{primaryEvidence.documentName}</span>
              </span>
              <span className="text-[#78716C] font-mono text-[10px] flex-shrink-0">
                Page {primaryEvidence.pageNumber}
              </span>
            </div>

            <blockquote className="text-[11px] text-[#57534E] italic border-l-2 border-[#D6D3CB] pl-2.5 my-2 leading-relaxed">
              &ldquo;{primaryEvidence.excerpt}&rdquo;
            </blockquote>
          </div>

          <div className="text-[10px] text-[#78716C] uppercase tracking-wider font-semibold mt-2">
            Representation Source
          </div>
        </div>

        {/* Document B */}
        <div className="rounded-lg bg-[#F5F3FF]/70 p-3.5 border border-[#DDD6FE] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#6D28D9] mb-1.5">
              <span className="flex items-center gap-1.5 text-[#6D28D9] truncate">
                <FileText className="w-3.5 h-3.5 text-[#6D28D9] flex-shrink-0" />
                <span className="truncate">{secondaryEvidence.documentName}</span>
              </span>
              <span className="text-[#6D28D9]/80 font-mono text-[10px] flex-shrink-0">
                {secondaryEvidence.clauseNumber || `Page ${secondaryEvidence.pageNumber}`}
              </span>
            </div>

            <blockquote className="text-[11px] text-[#1C1917] italic border-l-2 border-[#DDD6FE] pl-2.5 my-2 leading-relaxed">
              &ldquo;{secondaryEvidence.excerpt}&rdquo;
            </blockquote>
          </div>

          <div className="text-[10px] text-[#6D28D9] uppercase tracking-wider font-semibold mt-2">
            Binding Contractual Term
          </div>
        </div>
      </div>
    </Card>
  );
}
