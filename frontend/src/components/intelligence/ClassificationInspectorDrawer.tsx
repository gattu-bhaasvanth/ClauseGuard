"use client";

import React, { useEffect } from "react";
import { X, Shield, Layers, FileText } from "lucide-react";
import { EnhancedClause } from "@/types/intelligence";
import { ModelConfidenceBadge } from "./ModelConfidenceBadge";

interface ClassificationInspectorDrawerProps {
  clause: EnhancedClause | null;
  isOpen: boolean;
  onClose: () => void;
  onReclassify?: (clauseId: string, newCategory: string) => void;
}

export function ClassificationInspectorDrawer({
  clause,
  isOpen,
  onClose,
}: ClassificationInspectorDrawerProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !clause) return null;

  const isML = clause.classificationSource === "ML_TRANSFORMER";
  const confidencePct = Math.round((clause.confidence ?? 1.0) * 100);

  return (
    <div
      data-testid="classification-inspector-drawer-backdrop"
      className="fixed inset-0 z-50 bg-[#1C1917]/40 backdrop-blur-sm flex justify-end transition-opacity duration-200"
      onClick={onClose}
    >
      <div
        data-testid="classification-inspector-drawer"
        className="w-full max-w-lg bg-[#F9F8F5] border-l border-[#E7E5DF] h-full overflow-y-auto shadow-paper-deep flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="p-5 border-b border-[#E7E5DF] flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur z-10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#F4F2EC] border border-[#E7E5DF] text-[#1C1917]">
                  {clause.clauseNumber}
                </span>
                <span className="text-xs text-[#78716C]">Page {clause.pageNumber}</span>
              </div>
              <h2 className="text-base font-semibold text-[#1C1917] tracking-tight line-clamp-1">
                {clause.title}
              </h2>
            </div>
            <button
              type="button"
              data-testid="drawer-close-btn"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F4F2EC] transition-colors"
              aria-label="Close drawer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 space-y-5">
            {/* Primary Classification Card */}
            <div className="rounded-xl border border-[#E7E5DF] bg-white shadow-paper p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-[10px] uppercase font-semibold tracking-wider text-[#78716C]">
                  Primary Classification
                </span>
                <ModelConfidenceBadge
                  confidence={clause.confidence}
                  source={clause.classificationSource}
                />
              </div>

              <div>
                <span className="text-lg font-bold text-[#1C1917] block">
                  {clause.category}
                </span>
                {clause.explanationNotes && (
                  <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                    {clause.explanationNotes}
                  </p>
                )}
              </div>

              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[11px] font-mono text-[#57534E]">
                  <span>Calibrated Confidence</span>
                  <span className="text-[#15803D] font-semibold">{confidencePct}%</span>
                </div>
                <div className="w-full bg-[#F4F2EC] h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      confidencePct >= 85
                        ? "bg-[#15803D]"
                        : confidencePct >= 65
                        ? "bg-[#57534E]"
                        : "bg-[#B45309]"
                    }`}
                    style={{ width: `${confidencePct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Top Alternatives */}
            {clause.topAlternatives && clause.topAlternatives.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#1C1917] flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#57534E]" />
                    Top Alternative Categories
                  </span>
                  <span className="text-[10px] text-[#78716C]">Softmax distribution</span>
                </div>

                <div className="space-y-2">
                  {clause.topAlternatives.map((alt, i) => {
                    const altPct = Math.round(alt.probability * 100);
                    return (
                      <div
                        key={i}
                        className="rounded-lg border border-[#E7E5DF] bg-white p-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="text-[#1C1917] block truncate font-medium">
                            {alt.category}
                          </span>
                          <div className="w-full bg-[#F4F2EC] h-1.5 rounded-full mt-1.5 overflow-hidden">
                            <div
                              className="h-full bg-[#78716C] rounded-full"
                              style={{ width: `${Math.max(4, altPct)}%` }}
                            />
                          </div>
                        </div>
                        <span className="font-mono text-[#57534E] text-[11px] font-semibold flex-shrink-0">
                          {altPct}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Statutory Risk Assessment */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#1C1917] flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#14532D]" />
                Statutory Risk Assessment
              </span>
              <div className="rounded-xl border border-[#E7E5DF] bg-white p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#57534E]">Risk Profile:</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded font-semibold uppercase border ${
                      clause.status === "RISK"
                        ? "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]"
                        : clause.status === "INCONSISTENCY" || clause.status === "REVIEW_REQUIRED"
                        ? "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]"
                        : "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]"
                    }`}
                  >
                    {clause.status} {clause.severity && `• ${clause.severity}`}
                  </span>
                </div>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  {clause.analysisSummary ||
                    "Standard contractual provision under regulatory benchmarks."}
                </p>
                {clause.riskDetails && (
                  <p className="text-xs text-[#B45309] pt-1 border-t border-[#E7E5DF]">
                    ⚠ {clause.riskDetails}
                  </p>
                )}
              </div>
            </div>

            {/* Verbatim Source Evidence */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[#1C1917] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#57534E]" />
                Raw Legal Excerpt
              </span>
              <div className="rounded-xl border border-[#E7E5DF] bg-white p-3 text-xs text-[#1C1917] font-mono leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap select-text">
                {clause.fullExcerpt || clause.previewText}
              </div>
            </div>
          </div>
        </div>

        {/* Audit Provenance Footer */}
        <div className="p-4 border-t border-[#E7E5DF] bg-white text-[11px] text-[#57534E] space-y-1">
          <div className="flex items-center justify-between">
            <span>Model Version:</span>
            <span className="font-mono text-[#1C1917]">{clause.modelVersion || "cg-intel-v1.0.0"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Dataset Provenance:</span>
            <span className="font-mono text-[#1C1917]">
              {clause.datasetVersion || "cg-statutory-corpus-v1.0"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Engine:</span>
            <span className="font-mono text-[#14532D] font-medium">
              {isML ? "Local ML Prototype (FastEmbed ONNX)" : "Deterministic Heuristic"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
