import React from "react";
import { ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";

interface LegalDisclaimerNoticeProps {
  className?: string;
  variant?: "banner" | "compact" | "footer";
}

export function LegalDisclaimerNotice({
  className,
  variant = "compact",
}: LegalDisclaimerNoticeProps) {
  if (variant === "footer") {
    return (
      <div className={cn("text-[11px] text-[#78716C] leading-relaxed border-t border-[#E7E5DF] pt-4", className)}>
        <p>
          <strong className="text-[#57534E]">Informational Document Analysis Notice:</strong> ClauseGuard is an automated document intelligence system designed to help users identify potential risks and cross-document inconsistencies. ClauseGuard does not provide legal advice, representation, or formal opinions. All outputs require independent professional verification before executing binding agreements.
        </p>
      </div>
    );
  }

  if (variant === "banner") {
    return (
      <div
        className={cn(
          "flex items-start gap-3 p-4 rounded-xl border border-[#E7E5DF] bg-[#F4F2EC]/80 text-xs text-[#57534E] leading-relaxed",
          className
        )}
      >
        <ShieldAlert className="w-5 h-5 text-[#B45309] flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-[#1C1917] block mb-0.5">
            Informational Document Analysis System
          </span>
          <p>
            ClauseGuard provides automated discrepancy detection and clause risk tagging. It is not an attorney and does not offer legal advice. Findings marked as &ldquo;Potential Risk&rdquo; or &ldquo;Potential Inconsistency&rdquo; are informational indicators that require verification by qualified legal counsel.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E7E5DF] bg-[#F4F2EC]/70 text-[11px] text-[#57534E]",
        className
      )}
    >
      <ShieldAlert className="w-3.5 h-3.5 text-[#78716C] flex-shrink-0" />
      <span>
        Informational analysis only. Not legal advice. Requires professional verification.
      </span>
    </div>
  );
}
