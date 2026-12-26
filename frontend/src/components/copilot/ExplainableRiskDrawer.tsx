"use client";

import React, { useState, useEffect } from "react";
import { ExplainableRiskData } from "@/types/copilot";
import { fetchExplainableRisk } from "@/lib/api";
import { QuantifiedImpactCard } from "./QuantifiedImpactCard";
import { NegotiationScriptBox } from "./NegotiationScriptBox";
import {
  X,
  Scale,
  FileText,
  AlertTriangle,
  Loader2,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";

interface ExplainableRiskDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bundleId: string;
  findingId: string | null;
  onOpenDocumentViewer?: (docName: string, pageNumber: number) => void;
}

export const ExplainableRiskDrawer: React.FC<ExplainableRiskDrawerProps> = ({
  isOpen,
  onClose,
  bundleId,
  findingId,
  onOpenDocumentViewer,
}) => {
  const [data, setData] = useState<ExplainableRiskData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && findingId) {
      setIsLoading(true);
      fetchExplainableRisk(bundleId, findingId)
        .then((res) => setData(res))
        .catch(() => setData(null))
        .finally(() => setIsLoading(false));
    }
  }, [isOpen, findingId, bundleId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1917]/40 backdrop-blur-sm transition-opacity duration-300"
      role="dialog"
      aria-modal="true"
      aria-label="Explainable Risk Intelligence"
    >
      <div className="w-full max-w-2xl bg-[#F9F8F5] border-l border-[#E7E5DF] h-full flex flex-col shadow-paper-deep animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#E7E5DF] bg-white">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#FEF2F2] border border-[#FECACA]">
              <ShieldAlert className="w-5 h-5 text-[#B91C1C]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]">
                  {data?.severity || "CRITICAL"}
                </span>
                <span className="text-xs font-mono text-[#78716C]">
                  ID: {findingId}
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#1C1917] mt-0.5">
                {data?.title || "Explainable Risk Analysis"}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <kbd className="hidden sm:inline-block text-[10px] text-[#57534E] bg-[#F4F2EC] px-2 py-1 rounded border border-[#E7E5DF] font-mono">
              ESC
            </kbd>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-[#F4F2EC] text-[#57534E] hover:text-[#1C1917] transition-colors"
              aria-label="Close explainability drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-24 text-[#57534E]">
              <Loader2 className="w-8 h-8 text-[#14532D] animate-spin mb-3" />
              <p className="text-sm">Synthesizing statutory benchmarks and evidence lineage...</p>
            </div>
          ) : data ? (
            <>
              {/* Question Banner */}
              <div className="p-3.5 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                    Why is this clause considered risky?
                  </h4>
                  <p className="text-xs text-[#1C1917] mt-1 leading-relaxed">
                    {data.plainEnglishHarm}
                  </p>
                </div>
              </div>

              {/* Quantified Financial Impact */}
              {data.quantifiedImpact && (
                <QuantifiedImpactCard impactText={data.quantifiedImpact} />
              )}

              {/* Statutory Benchmark Section */}
              <div className="p-4 rounded-xl bg-white border border-[#E7E5DF] shadow-paper space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917] uppercase tracking-wide">
                  <Scale className="w-4 h-4 text-[#14532D]" />
                  <span>Statutory Benchmark &amp; Regulatory Rulings</span>
                </div>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  {data.statutoryBenchmark}
                </p>
              </div>

              {/* 5-Tier Evidence Lineage */}
              <div className="p-4 rounded-xl bg-white border border-[#E7E5DF] shadow-paper space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917] uppercase tracking-wide">
                    <FileText className="w-4 h-4 text-[#14532D]" />
                    <span>5-Tier Evidence Lineage</span>
                  </div>
                  {onOpenDocumentViewer && (
                    <button
                      onClick={() =>
                        onOpenDocumentViewer(
                          data.lineage.documentName,
                          data.lineage.pageNumber
                        )
                      }
                      className="text-xs text-[#14532D] hover:text-[#0F3F22] inline-flex items-center gap-1 font-semibold transition-colors"
                    >
                      <span>Jump to Page {data.lineage.pageNumber}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2 rounded bg-[#F9F8F5] border border-[#E7E5DF]">
                    <span className="text-[#78716C] text-[10px] block">Document:</span>
                    <span className="text-[#1C1917] truncate block">
                      {data.lineage.documentName}
                    </span>
                  </div>
                  <div className="p-2 rounded bg-[#F9F8F5] border border-[#E7E5DF]">
                    <span className="text-[#78716C] text-[10px] block">Page &amp; Clause:</span>
                    <span className="text-[#14532D] font-semibold block">
                      Page {data.lineage.pageNumber} • {data.lineage.clauseNumber || "General"}
                    </span>
                  </div>
                </div>

                {/* Verbatim Excerpt */}
                <div className="p-3.5 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF] text-xs font-mono text-[#1C1917] leading-relaxed border-l-2 border-l-[#14532D]">
                  <span className="text-[10px] uppercase tracking-wider text-[#78716C] block mb-1">
                    Verbatim Operative Excerpt:
                  </span>
                  &ldquo;{data.lineage.verbatimExcerpt}&rdquo;
                </div>
              </div>

              {/* Actionable Negotiation Amendment Script */}
              {data.recommendedNegotiationScript && (
                <NegotiationScriptBox script={data.recommendedNegotiationScript} />
              )}
            </>
          ) : (
            <div className="text-center py-20 text-[#57534E] text-sm">
              Finding details could not be loaded.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
