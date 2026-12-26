"use client";

import React from "react";
import { TransactionCommandCenterData, PriorityActionItem } from "@/types/copilot";
import { RiskVectorGrid } from "./RiskVectorGrid";
import { FinancialExposureCard } from "./FinancialExposureCard";
import { PriorityActionList } from "./PriorityActionList";
import { PlaybookRulesChecklist } from "@/components/playbook/PlaybookRulesChecklist";
import { NegotiationScriptBox } from "./NegotiationScriptBox";
import { Sparkles, Calendar, FileText, ShieldAlert, CheckCircle, FileSpreadsheet, Scale, ChevronDown, ChevronUp } from "lucide-react";

interface TransactionCommandCenterProps {
  data: TransactionCommandCenterData;
  onOpenCopilot: () => void;
  onOpenBrief: () => void;
  onOpenTimeline: () => void;
  onSelectRiskFinding: (findingId: string) => void;
  onOpenDemandDossier?: () => void;
}

export const TransactionCommandCenter: React.FC<TransactionCommandCenterProps> = ({
  data,
  onOpenCopilot,
  onOpenBrief,
  onOpenTimeline,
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
    if (vectorId === "timeline_delivery") {
      onOpenTimeline();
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
      {/* Hero Executive Header */}
      <div className="rounded-2xl bg-gradient-to-r from-[#121622] via-[#10141d] to-[#0d1017] border border-zinc-800 p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono font-medium px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Transaction Intelligence Active
              </span>
              <span className="text-xs font-mono text-zinc-400">
                Bundle ID: {data.bundleId}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-zinc-100 tracking-tight">
              {data.projectName} — {data.unitNumber}
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Developer: <span className="text-zinc-200 font-medium">{data.developerName}</span> • Analyzed {data.totalDocumentsCount} documents & {data.totalClausesAnalyzed} contractual clauses
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenCopilot}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs shadow-lg shadow-emerald-500/10 transition-all active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ask Copilot</span>
              <kbd className="hidden sm:inline-block text-[10px] bg-emerald-600/30 text-zinc-950 font-mono px-1.5 py-0.5 rounded">
                ⌘K
              </kbd>
            </button>

            <button
              onClick={() => {
                if (onOpenDemandDossier) {
                  onOpenDemandDossier();
                } else {
                  setIsDossierOpen(true);
                  setTimeout(() => {
                    const el = document.getElementById("negotiation-dossier-section");
                    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                  }, 100);
                }
              }}
              data-testid="generate-demand-notice-btn"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 hover:text-white border border-emerald-500/30 font-semibold text-xs transition-all active:scale-95 shadow-md shadow-emerald-500/5"
            >
              <Scale className="w-4 h-4 text-emerald-400" />
              <span>Demand Notice</span>
            </button>

            <button
              onClick={onOpenTimeline}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-zinc-700/80 font-medium text-xs transition-all active:scale-95"
            >
              <Calendar className="w-4 h-4 text-amber-400" />
              <span>Timeline & Obligations</span>
            </button>

            <button
              onClick={onOpenBrief}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-zinc-700/80 font-medium text-xs transition-all active:scale-95"
            >
              <FileText className="w-4 h-4 text-blue-400" />
              <span>Executive Brief</span>
            </button>
          </div>
        </div>
      </div>

      {/* 5 Risk Vectors */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
            Multi-Dimensional Risk Vectors
          </h2>
          <span className="text-xs text-zinc-400">
            Click any vector to inspect evidence
          </span>
        </div>
        <RiskVectorGrid
          riskVectors={data.riskVectors}
          onSelectVector={handleSelectVector}
        />
      </div>

      {/* Financial Exposure Card with Live Delay Simulator */}
      <FinancialExposureCard
        financial={data.financialExposure}
        onExploreExposure={() => {
          const id = getVectorFindingId(["financial_exposure", "contractual_asymmetry"]);
          if (id) onSelectRiskFinding(id);
          else onOpenCopilot();
        }}
      />

      {/* Statutory RERA Buyer Protection Playbook (Phase 3) */}
      <PlaybookRulesChecklist baseScore={data.healthScore || 74} />

      {/* Automated Negotiation Dossier (Phase 4) */}
      <div id="negotiation-dossier-section" className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
              Automated Negotiation Dossier & Legal Demand
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
              RERA Section 18
            </span>
          </div>
          <button
            onClick={() => setIsDossierOpen((prev) => !prev)}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 transition-colors"
          >
            <span>{isDossierOpen ? "Hide Notice Canvas" : "Expand Full Notice Canvas"}</span>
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
            onClick={() => setIsDossierOpen(true)}
            className="p-4 rounded-2xl bg-zinc-900/60 hover:bg-zinc-900/90 border border-zinc-800 hover:border-emerald-500/30 transition-all cursor-pointer flex items-center justify-between group shadow-lg"
          >
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-105 transition-transform">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-zinc-200 group-hover:text-white transition-colors">
                  Generate Formal Developer Demand & Statutory Counter-Redlines
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Pre-compiled legal notice aggregating 4 High severity contract breaches, delay asymmetry, and Supreme Court precedent citations.
                </p>
              </div>
            </div>
            <button className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold group-hover:bg-emerald-500 group-hover:text-zinc-950 transition-all">
              Open Dossier →
            </button>
          </div>
        )}
      </div>

      {/* Priority Actions */}
      <PriorityActionList
        actions={data.priorityActions}
        onSelectAction={handleSelectAction}
      />
    </div>
  );
};
