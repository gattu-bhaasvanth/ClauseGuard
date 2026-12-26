"use client";

import React from "react";
import { TransactionCommandCenterData, PriorityActionItem } from "@/types/copilot";
import { RiskVectorGrid } from "./RiskVectorGrid";
import { PriorityActionList } from "./PriorityActionList";
import { NegotiationScriptBox } from "./NegotiationScriptBox";
import { Scale, ChevronDown, ChevronUp } from "lucide-react";

interface TransactionCommandCenterProps {
  data: TransactionCommandCenterData;
  onOpenCopilot: () => void;
  onOpenIssues?: () => void;
  onSelectRiskFinding: (findingId: string) => void;
  onOpenDemandDossier?: () => void;
}

export const TransactionCommandCenter: React.FC<TransactionCommandCenterProps> = ({
  data,
  onOpenCopilot,
  onOpenIssues,
  onSelectRiskFinding,
  onOpenDemandDossier,
}) => {
  const [isDossierOpen, setIsDossierOpen] = React.useState(false);

  React.useEffect(() => {
    const handleOpenDossier = () => {
      setIsDossierOpen(true);
      setTimeout(() => {
        const el = document.getElementById("negotiation-dossier-section");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    };

    window.addEventListener("open-negotiation-dossier", handleOpenDossier);
    return () => window.removeEventListener("open-negotiation-dossier", handleOpenDossier);
  }, []);

  const getVectorFindingId = (vectorIds: string[]): string | null => {
    for (const vid of vectorIds) {
      const vec = data.riskVectors?.find((v) => v.id === vid);
      if (vec && vec.findingIds && vec.findingIds.length > 0) {
        return vec.findingIds[0];
      }
    }
    const anyWithFinding = data.riskVectors?.find((v) => v.findingIds && v.findingIds.length > 0);
    return anyWithFinding?.findingIds?.[0] || null;
  };

  const handleSelectAction = (action: PriorityActionItem) => {
    const id = getVectorFindingId(
      action.id === "act-01" || action.id === "act-02"
        ? ["contractual_asymmetry", "financial_exposure"]
        : action.id === "act-03"
        ? ["timeline_delivery"]
        : ["dimensional_variance"]
    );
    if (id) {
      onSelectRiskFinding(id);
    } else {
      onOpenCopilot();
    }
  };

  const handleSelectVector = (vectorId: string) => {
    if (vectorId === "timeline_delivery" && onOpenIssues) {
      onOpenIssues();
      return;
    }
    const id = getVectorFindingId([vectorId]);
    if (id) {
      onSelectRiskFinding(id);
    } else {
      onOpenCopilot();
    }
  };

  return (
    <div className="space-y-6">
      {/* 5 Key Risk Areas */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Key Risk Areas
          </h2>
          <span className="text-xs text-zinc-400">
            Click any card to inspect details
          </span>
        </div>
        <RiskVectorGrid
          riskVectors={data.riskVectors}
          onSelectVector={handleSelectVector}
        />
      </div>

      {/* Priority Actions (Deduplicated) */}
      <PriorityActionList
        actions={data.priorityActions}
        onSelectAction={handleSelectAction}
      />

      {/* Compact Demand Letter / Negotiation Notice */}
      <div id="negotiation-dossier-section" className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
              Negotiation &amp; Change Request Letter
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
              RERA Section 18
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsDossierOpen((prev) => !prev)}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 transition-colors"
          >
            <span>{isDossierOpen ? "Hide Letter" : "Open Letter"}</span>
            {isDossierOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {isDossierOpen ? (
          <NegotiationScriptBox
            dossierData={{
              bundleId: data.bundleId,
              projectName: data.projectName,
              unitNumber: data.unitNumber,
              developerName: data.developerName,
              totalConsideration: data.financialExposure?.baseConsiderationFormatted || "₹1,45,00,000",
            }}
            onClose={() => setIsDossierOpen(false)}
          />
        ) : (
          <div
            onClick={() => {
              if (onOpenDemandDossier) {
                onOpenDemandDossier();
              } else {
                setIsDossierOpen(true);
              }
            }}
            data-testid="generate-demand-notice-btn"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (onOpenDemandDossier) {
                  onOpenDemandDossier();
                } else {
                  setIsDossierOpen(true);
                }
              }
            }}
            className="p-4 rounded-2xl bg-zinc-900/60 hover:bg-zinc-900/90 border border-zinc-800 hover:border-emerald-500/30 transition-all cursor-pointer flex items-center justify-between group shadow-lg"
          >
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-105 transition-transform">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-zinc-200 group-hover:text-white transition-colors">
                  Generate Builder Change Request &amp; Demand Notice
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Ready-to-send email and formal letter listing flagged contract risks and RERA protections.
                </p>
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold group-hover:bg-emerald-500 group-hover:text-zinc-950 transition-all shrink-0">
              Draft Letter →
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
