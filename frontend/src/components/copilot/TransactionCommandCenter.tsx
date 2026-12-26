"use client";

import React from "react";
import { TransactionCommandCenterData, PriorityActionItem } from "@/types/copilot";
import { RiskVectorGrid } from "./RiskVectorGrid";
import { PriorityActionList } from "./PriorityActionList";
import { NegotiationScriptBox } from "./NegotiationScriptBox";
import { StackedBundleTopology3D, BundleLayerItem } from "@/components/motion/StackedBundleTopology3D";
import { Scale, ChevronDown, ChevronUp } from "lucide-react";

interface TransactionCommandCenterProps {
  data: TransactionCommandCenterData;
  documents?: Array<{ id?: string; fileName?: string; file_name?: string; documentType?: string; pageCount?: number }>;
  inconsistenciesCount?: number;
  onOpenCopilot: () => void;
  onOpenIssues?: () => void;
  onSelectRiskFinding: (findingId: string) => void;
  onOpenDemandDossier?: () => void;
}

export const TransactionCommandCenter: React.FC<TransactionCommandCenterProps> = ({
  data,
  documents = [],
  inconsistenciesCount = 0,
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

  const topologyLayers: BundleLayerItem[] | undefined =
    documents && documents.length > 0
      ? documents.slice(0, 3).map((d, idx) => {
          const fname = d.fileName || d.file_name || `Document ${idx + 1}`;
          const dtype = (d.documentType || "DOCUMENT").replace(/_/g, " ");
          const tone: "critical" | "warning" | "safe" =
            idx === 0 ? "safe" : idx === 1 ? "warning" : "critical";
          return {
            id: d.id || `layer-${idx}`,
            title: fname,
            role: dtype,
            meta: `${d.pageCount || 1} page${(d.pageCount || 1) === 1 ? "" : "s"} analyzed`,
            clauseTag: `Layer ${idx + 1}`,
            highlightTone: (data.totalFindingsCount || 0) === 0 ? "safe" : tone,
          };
        })
      : undefined;

  return (
    <div className="space-y-6">
      {/* 5 Key Risk Areas */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#57534E]">
            Key Risk Areas
          </h2>
          <span className="text-xs text-[#78716C]">
            Click any card to inspect details
          </span>
        </div>
        <RiskVectorGrid
          riskVectors={data.riskVectors}
          onSelectVector={handleSelectVector}
        />
      </div>

      {/* Priority Actions + 3D Bundle Stack */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <PriorityActionList
            actions={data.priorityActions}
            onSelectAction={handleSelectAction}
          />
        </div>
        <div className="xl:col-span-4">
          <StackedBundleTopology3D
            compact
            layers={topologyLayers}
            mismatchLabel={
              inconsistenciesCount > 0
                ? `${inconsistenciesCount} Cross-Document Discrepanc${inconsistenciesCount === 1 ? "y" : "ies"}`
                : (data.totalFindingsCount || 0) > 0
                ? `${data.totalFindingsCount} Clauses Flagged for Review`
                : "Bundle Clauses Aligned"
            }
            mismatchSublabel={`${data.totalDocumentsCount || documents.length || 1} file(s) • ${data.totalClausesAnalyzed || 0} clauses`}
          />
        </div>
      </div>

      {/* Compact Demand Letter / Negotiation Notice */}
      <div id="negotiation-dossier-section" className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-[#57534E]">
              Negotiation &amp; Change Request Letter
            </h2>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] font-semibold">
              RERA Section 18
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsDossierOpen((prev) => !prev)}
            className="text-xs text-[#14532D] hover:text-[#0F3F22] font-semibold flex items-center gap-1 transition-colors"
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
            className="p-4 rounded-2xl bg-white hover:bg-[#F9F8F5] border border-[#E7E5DF] hover:border-[#BBF7D0] transition-all cursor-pointer flex items-center justify-between gap-4 group shadow-paper hover:shadow-paper-lift"
          >
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-[#F0FDF4] text-[#14532D] border border-[#BBF7D0] group-hover:scale-105 transition-transform">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#1C1917] group-hover:text-[#14532D] transition-colors">
                  Generate Builder Change Request &amp; Demand Notice
                </div>
                <p className="text-xs text-[#57534E] mt-0.5">
                  Ready-to-send email and formal letter listing flagged contract risks and RERA protections.
                </p>
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-lg bg-[#14532D] text-white text-xs font-semibold group-hover:bg-[#0F3F22] transition-all shrink-0 shadow-sm">
              Draft Letter →
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
