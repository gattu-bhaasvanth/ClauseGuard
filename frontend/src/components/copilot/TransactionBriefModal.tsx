"use client";

import React, { useState, useEffect } from "react";
import { TransactionBriefData } from "@/types/copilot";
import { fetchTransactionBrief, downloadTransactionBriefPdf } from "@/lib/api";
import { BriefSectionPreview } from "./BriefSectionPreview";
import { X, Download, Printer, FileText, Loader2, ShieldCheck } from "lucide-react";

interface TransactionBriefModalProps {
  isOpen: boolean;
  onClose: () => void;
  bundleId: string;
}

export const TransactionBriefModal: React.FC<TransactionBriefModalProps> = ({
  isOpen,
  onClose,
  bundleId,
}) => {
  const [brief, setBrief] = useState<TransactionBriefData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      fetchTransactionBrief(bundleId)
        .then((res) => setBrief(res))
        .catch(() => setBrief(null))
        .finally(() => setIsLoading(false));
    }
  }, [isOpen, bundleId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleDownloadPdf = async () => {
    try {
      setIsDownloading(true);
      const blob = await downloadTransactionBriefPdf(bundleId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ClauseGuard_Brief_${bundleId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error("PDF download failed:", err);
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Executive Transaction Brief"
    >
      <div className="w-full max-w-4xl bg-[#F9F8F5] border border-[#E7E5DF] rounded-2xl max-h-[90vh] flex flex-col shadow-paper-deep animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#E7E5DF] bg-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0]">
              <FileText className="w-5 h-5 text-[#14532D]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-[#1C1917]">
                  Executive Transaction Brief
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] font-semibold">
                  7 Evidence-Backed Sections
                </span>
              </div>
              <p className="text-xs text-[#57534E]">
                {brief?.project || "Property Transaction"} ({brief?.unit}) • Generated: {brief?.generatedAt}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2 rounded-lg hover:bg-[#F4F2EC] text-[#57534E] hover:text-[#1C1917] transition-colors"
              title="Print Brief"
              aria-label="Print Brief"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={isDownloading || !brief}
              className="px-3.5 py-1.5 rounded-lg bg-[#14532D] hover:bg-[#0F3F22] text-white font-semibold text-xs flex items-center gap-1.5 transition-all disabled:opacity-50 shadow-sm"
            >
              {isDownloading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>Export PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-[#F4F2EC] text-[#57534E] hover:text-[#1C1917] transition-colors ml-1"
              aria-label="Close brief modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-24 text-[#57534E]">
              <Loader2 className="w-8 h-8 text-[#14532D] animate-spin mb-3" />
              <p className="text-sm">Synthesizing 7 executive transaction sections...</p>
            </div>
          ) : brief ? (
            <>
              {/* Executive Snapshot Card */}
              <div className="p-4 rounded-xl bg-white border border-[#E7E5DF] shadow-paper flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono text-[#78716C] uppercase tracking-wider block">
                    Forensic Overview
                  </span>
                  <h2 className="text-lg font-bold text-[#1C1917]">
                    {brief.project} — {brief.unit}
                  </h2>
                  <p className="text-xs text-[#57534E]">
                    Developer: {brief.developer}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[10px] text-[#78716C] block font-mono">
                      Total Capital At Risk:
                    </span>
                    <span className="text-base font-bold font-mono text-[#B91C1C]">
                      {brief.totalFinancialExposure}
                    </span>
                  </div>
                  <div className="px-3.5 py-2 rounded-xl bg-[#F9F8F5] border border-[#E7E5DF] text-center">
                    <span className="text-[10px] text-[#57534E] block">Health Index</span>
                    <span className="text-lg font-bold font-mono text-[#14532D]">
                      {brief.healthScore}/100
                    </span>
                  </div>
                </div>
              </div>

              {/* 7 Sections */}
              <div className="space-y-4">
                {brief.sections.map((sec) => (
                  <BriefSectionPreview key={sec.sectionNumber} section={sec} />
                ))}
              </div>

              {/* Disclaimer */}
              <div className="p-3.5 rounded-lg bg-[#F4F2EC] border border-[#E7E5DF] text-[11px] text-[#57534E] leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-[#14532D] shrink-0 mt-0.5" />
                <span>{brief.disclaimer}</span>
              </div>
            </>
          ) : (
            <div className="text-center py-20 text-[#57534E] text-sm">
              Failed to generate brief.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
