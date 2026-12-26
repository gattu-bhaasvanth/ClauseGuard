"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  AlertTriangle,
  Download,
  Eye,
  Sparkles,
  Compass,
  Scale,
  Calculator,
  MessageSquareText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  MOCK_SKYVIEW_TRANSACTION,
  MOCK_COMMAND_CENTER_DATA,
  MOCK_TIMELINE_DATA,
} from "@/mock/demoData";
import { Transaction } from "@/types/transaction";
import { InconsistencyCard } from "@/components/transactions/InconsistencyCard";
import { RiskCard } from "@/components/transactions/RiskCard";
import { DocumentTable } from "@/components/documents/DocumentTable";
import { TransactionHealthScore } from "@/components/dashboard/TransactionHealthScore";
import { SemanticExplorationWorkspace } from "@/components/transactions/SemanticExplorationWorkspace";
import { TransactionCommandCenter } from "@/components/copilot/TransactionCommandCenter";
import { FinancialExposureCard } from "@/components/copilot/FinancialExposureCard";
import { TransactionCopilotPanel } from "@/components/copilot/TransactionCopilotPanel";
import { ExplainableRiskDrawer } from "@/components/copilot/ExplainableRiskDrawer";
import { IntelligentTimeline } from "@/components/copilot/IntelligentTimeline";
import { PlaybookRulesChecklist } from "@/components/playbook/PlaybookRulesChecklist";
import { usePlaybook } from "@/lib/playbookStore";
import { TransactionBriefModal } from "@/components/copilot/TransactionBriefModal";
import { ProcessingStatusPipeline } from "@/components/shared/ProcessingStatusPipeline";
import { fetchCommandCenter, fetchTimeline, fetchTransactionById } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type DetailTab = "summary" | "issues" | "calculator" | "ask-ai";

export default function TransactionOverviewPage({
  params,
}: {
  params: { id: string };
}) {
  const transactionId = params.id || "skyview-a1204";
  const [transaction, setTransaction] = useState<Transaction | any>(
    transactionId === "skyview-a1204" ? MOCK_SKYVIEW_TRANSACTION : null
  );
  const [isLoading, setIsLoading] = useState(transactionId !== "skyview-a1204");
  const [activeTab, setActiveTab] = useState<DetailTab>("summary");
  const [showDatesAndDocs, setShowDatesAndDocs] = useState(false);

  // Live Playbook Strictness & Health Engine
  const {
    rules: playbookRules,
    score: liveHealthScore,
    delta: healthScoreDelta,
  } = usePlaybook(transaction?.healthScore || 74);

  // Modals & Drawers
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);
  const [isBriefModalOpen, setIsBriefModalOpen] = useState(false);
  const [explainFindingId, setExplainFindingId] = useState<string | null>(null);

  // Command Center & Timeline Data
  const [commandCenterData, setCommandCenterData] = useState<any>(
    transactionId === "skyview-a1204" ? MOCK_COMMAND_CENTER_DATA : null
  );
  const [timelineData, setTimelineData] = useState<any>(
    transactionId === "skyview-a1204" ? MOCK_TIMELINE_DATA : null
  );

  useEffect(() => {
    setIsLoading(true);

    fetchTransactionById(transactionId)
      .then((res) => {
        if (res) {
          setTransaction(res);
          if (typeof window !== "undefined") {
            const proj = res.property?.project || res.property?.projectName || "";
            const unt = res.property?.unit || res.property?.unitNumber || "";
            const title =
              proj && unt ? `${proj} — ${unt}` : res.title || "Custom Transaction";
            window.dispatchEvent(
              new CustomEvent("cg-tx-loaded", { detail: { id: res.id, title } })
            );
          }
        } else if (transactionId === "skyview-a1204") {
          setTransaction(MOCK_SKYVIEW_TRANSACTION);
        }
      })
      .catch(() => {
        if (transactionId === "skyview-a1204") {
          setTransaction(MOCK_SKYVIEW_TRANSACTION);
        }
      })
      .finally(() => setIsLoading(false));

    fetchCommandCenter(transactionId)
      .then((res) => {
        if (res) setCommandCenterData(res);
      })
      .catch(() => {
        if (transactionId === "skyview-a1204") {
          setCommandCenterData(MOCK_COMMAND_CENTER_DATA);
        }
      });

    fetchTimeline(transactionId)
      .then((res) => {
        if (res) setTimelineData(res);
      })
      .catch(() => {
        if (transactionId === "skyview-a1204") {
          setTimelineData(MOCK_TIMELINE_DATA);
        }
      });
  }, [transactionId]);

  // Global Cmd+K / Ctrl+K shortcut to toggle Ask AI drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCopilotOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        if (isCopilotOpen) setIsCopilotOpen(false);
        if (isBriefModalOpen) setIsBriefModalOpen(false);
        if (explainFindingId) setExplainFindingId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCopilotOpen, isBriefModalOpen, explainFindingId]);

  // Listen for custom events or ?open= query param
  useEffect(() => {
    const handleOpenDossier = () => {
      setActiveTab("summary");
      setTimeout(() => {
        const el = document.getElementById("negotiation-dossier-section");
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
    };
    const handleOpenCopilot = () => setIsCopilotOpen(true);

    if (typeof window !== "undefined") {
      const openParam = new URLSearchParams(window.location.search).get("open");
      if (openParam === "dossier") setActiveTab("summary");
      if (openParam === "copilot") setIsCopilotOpen(true);
    }

    window.addEventListener("open-negotiation-dossier", handleOpenDossier);
    window.addEventListener("open-copilot-drawer", handleOpenCopilot);
    return () => {
      window.removeEventListener("open-negotiation-dossier", handleOpenDossier);
      window.removeEventListener("open-copilot-drawer", handleOpenCopilot);
    };
  }, []);

  const effectiveCommandCenterData = commandCenterData || {
    bundleId: transaction?.id || transactionId,
    projectName: transaction?.property?.project || "Custom Transaction",
    unitNumber: transaction?.property?.unit || "Unit",
    developerName: transaction?.property?.developer || "Developer",
    healthScore: transaction?.healthScore || 85,
    riskLevel: "LOW",
    financialExposure: {
      totalFinancialAtRisk: 0,
      totalFinancialAtRiskFormatted: "₹0",
      baseConsideration: transaction?.property?.salePrice || 0,
      baseConsiderationFormatted: "₹0",
      earnestMoneyForfeitRisk: 0,
      earnestMoneyForfeitRiskFormatted: "₹0",
      statutoryForfeitLimit: 0,
      statutoryForfeitLimitFormatted: "₹0",
      excessForfeitExposure: 0,
      excessForfeitExposureFormatted: "₹0",
      delayInterestRateBuyer: 0,
      delayCompensationRateDeveloper: 0,
      monthlyAsymmetryCost: 0,
      monthlyAsymmetryCostFormatted: "₹0 / mo",
      areaDiscrepancyCostImpact: 0,
      areaDiscrepancyCostImpactFormatted: "₹0",
    },
    riskVectors: [],
    priorityActions: [],
    missingDocumentsCount: 0,
    totalDocumentsCount: transaction?.documentsCount || 0,
    totalClausesAnalyzed: transaction?.clauses?.length || 0,
    totalFindingsCount: transaction?.issuesCount || 0,
  };

  const effectiveTimelineData = timelineData || {
    bundleId: transaction?.id || transactionId,
    events: [],
    totalEvents: 0,
    conflictingEventsCount: 0,
    contractualEventsCount: 0,
    marketingEventsCount: 0,
    inferredEventsCount: 0,
    uncertainEventsCount: 0,
  };

  if (isLoading || !transaction) {
    return (
      <div className="flex items-center justify-center min-h-[460px] p-4">
        <ProcessingStatusPipeline
          currentStage="VERIFYING"
          title="Analyzing Transaction"
          subtitle="Loading contract findings, risk scores, and document references"
          className="w-full max-w-xl shadow-2xl border-emerald-500/20"
        />
      </div>
    );
  }

  const inconsistenciesCount =
    (transaction.inconsistenciesCount ?? transaction.inconsistencies?.length) || 0;
  const risksCount = (transaction.risksCount ?? transaction.risks?.length) || 0;
  const totalIssuesCount = transaction.issuesCount ?? inconsistenciesCount + risksCount;
  const activeRulesCount = playbookRules.filter((r) => r.enabled).length;

  return (
    <div className="space-y-6">
      {/* Single Clean Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {transaction.title ||
              `${transaction.property?.project || "Custom Transaction"} — ${
                transaction.property?.unit || "Unit"
              }`}
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            {transaction.property?.location || "Location not specified"} • Developer:{" "}
            {transaction.property?.developer || "Not specified"}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            data-testid="header-ask-copilot-btn"
            variant="emerald"
            size="sm"
            onClick={() => setIsCopilotOpen(true)}
            className="gap-1.5 text-xs shadow-subtle-glow font-semibold"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
            <span>Ask AI</span>
            <kbd className="hidden sm:inline-block text-[9px] bg-emerald-700/40 text-zinc-950 font-mono px-1 rounded ml-1">
              ⌘K
            </kbd>
          </Button>

          <Link href={`/dashboard/transactions/${transaction.id}/analysis`}>
            <Button variant="secondary" size="sm" className="gap-1.5 text-xs">
              <Eye className="w-3.5 h-3.5 text-zinc-400" />
              <span>View Documents</span>
            </Button>
          </Link>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsBriefModalOpen(true)}
            className="gap-1.5 text-xs"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Download Report</span>
          </Button>
        </div>
      </div>

      {/* 3 Clear KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center justify-between border-l-4 border-l-emerald-500">
          <div>
            <span className="text-[11px] uppercase font-semibold text-emerald-400 tracking-wider block">
              Health Score
            </span>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-bold font-mono text-white">
                {liveHealthScore}
              </span>
              <span className="text-xs font-mono text-zinc-500">/100</span>
            </div>
            <span className="text-[11px] text-zinc-400 block mt-0.5">
              {healthScoreDelta !== 0
                ? `${healthScoreDelta > 0 ? "+" : ""}${healthScoreDelta} pts from RERA rules`
                : "Overall contract safety score"}
            </span>
          </div>
          <TransactionHealthScore score={liveHealthScore} size="sm" showLabel={false} />
        </Card>

        <Card className="p-4 border-l-4 border-l-rose-500">
          <span className="text-[11px] uppercase font-semibold text-rose-400 tracking-wider block">
            Money at Risk
          </span>
          <span className="text-2xl font-bold font-mono text-rose-300 mt-1 block">
            {effectiveCommandCenterData.financialExposure?.totalFinancialAtRiskFormatted || "₹0"}
          </span>
          <span className="text-[11px] text-zinc-400 block mt-0.5">
            {(effectiveCommandCenterData.financialExposure?.totalFinancialAtRisk || 0) > 0
              ? "Potential forfeiture & area loss"
              : "No extra financial risk detected"}
          </span>
        </Card>

        <Card className="p-4 border-l-4 border-l-amber-500">
          <span className="text-[11px] uppercase font-semibold text-amber-400 tracking-wider block">
            Issues Found
          </span>
          <span className="text-2xl font-bold font-mono text-amber-400 mt-1 block">
            {totalIssuesCount}
          </span>
          <span className="text-[11px] text-zinc-400 block mt-0.5">
            {inconsistenciesCount} contradictions • {risksCount} risky clauses
          </span>
        </Card>
      </div>

      {/* 4 Plain-English Tabs */}
      <div className="space-y-5">
        <div className="flex items-center gap-2 border-b border-surface-border pb-1 overflow-x-auto">
          {[
            {
              id: "summary",
              label: "Summary",
              icon: Compass,
            },
            {
              id: "issues",
              label: `Issues & Risks (${totalIssuesCount})`,
              icon: AlertTriangle,
            },
            {
              id: "calculator",
              label: `Calculator & RERA Rules (${activeRulesCount})`,
              icon: Calculator,
            },
            {
              id: "ask-ai",
              label: "Ask AI",
              icon: MessageSquareText,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                data-testid={tab.id === "ask-ai" ? "tab-ask-clauseguard-btn" : undefined}
                onClick={() => {
                  setActiveTab(tab.id as DetailTab);
                  if (tab.id === "ask-ai") {
                    setTimeout(() => {
                      const el = document.getElementById("ask-clauseguard-workspace");
                      if (el) {
                        el.scrollIntoView({ behavior: "smooth", block: "start" });
                        const input = el.querySelector("input");
                        if (input) input.focus();
                      }
                    }, 50);
                  }
                }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-zinc-800 text-white font-semibold border border-zinc-700/80 shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-surface-subtle"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isActive ? "text-emerald-400" : "text-zinc-500"
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Summary */}
        {activeTab === "summary" && (
          <TransactionCommandCenter
            data={effectiveCommandCenterData}
            onOpenCopilot={() => setIsCopilotOpen(true)}
            onOpenIssues={() => setActiveTab("issues")}
            onSelectRiskFinding={(id) => setExplainFindingId(id)}
          />
        )}

        {/* Tab 2: Issues & Risks (Contradictions + Risky Clauses + Optional Timeline/Docs) */}
        {activeTab === "issues" && (
          <div className="space-y-8">
            {/* Contradictions across documents */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-zinc-100">
                    Document Contradictions ({inconsistenciesCount})
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Places where brochures or allotment letters disagree with the Builder-Buyer Agreement
                  </p>
                </div>
              </div>

              {!transaction.inconsistencies || transaction.inconsistencies.length === 0 ? (
                <div className="p-6 rounded-xl bg-surface border border-surface-border text-center text-xs text-zinc-400 space-y-1">
                  <p className="font-semibold text-zinc-300">
                    No cross-document discrepancies detected
                  </p>
                  <p className="text-zinc-500">
                    Upload additional files (brochures, allotment letters, or schedules) to compare terms across documents.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {transaction.inconsistencies.map((inc: any) => (
                    <InconsistencyCard
                      key={inc.id}
                      inconsistency={inc}
                      transactionId={transaction.id}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Risky Contract Clauses */}
            <div className="space-y-3">
              <div>
                <h2 className="text-sm font-semibold text-zinc-100">
                  Risky Contract Clauses ({risksCount})
                </h2>
                <p className="text-xs text-zinc-400">
                  One-sided penalties, high forfeiture caps, or handover clauses that work against the buyer
                </p>
              </div>

              {!transaction.risks || transaction.risks.length === 0 ? (
                <div className="p-6 rounded-xl bg-surface border border-surface-border text-center text-xs text-zinc-400 space-y-1">
                  <p className="font-semibold text-zinc-300">
                    No high-priority contractual risks detected
                  </p>
                  <p className="text-zinc-500">
                    No aggressive forfeiture or delay compensation asymmetry clauses were flagged.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {transaction.risks.map((risk: any) => {
                    const isPlaybookBreach = playbookRules.some(
                      (r) =>
                        r.enabled &&
                        (r.violatingClauseIds.includes(risk.id) ||
                          (risk.citation?.clauseNumber &&
                            r.violatingClauseIds.some((v) =>
                              risk.citation.clauseNumber.includes(
                                v.replace("cls-0", "Clause ")
                              )
                            )))
                    );

                    return (
                      <div key={risk.id} className="relative">
                        {isPlaybookBreach && (
                          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-mono text-rose-300 bg-rose-500/15 border border-rose-500/30 px-3 py-1 rounded-t-lg">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            <span>Violates your active RERA Buyer Protection rules</span>
                          </div>
                        )}
                        <RiskCard risk={risk} transactionId={transaction.id} />
                        <div className="mt-2 flex justify-end">
                          <button
                            onClick={() => setExplainFindingId(risk.id)}
                            className="text-xs text-emerald-400 hover:text-emerald-300 font-medium inline-flex items-center gap-1 transition-colors"
                          >
                            <span>See plain-English explanation</span>
                            <span>→</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Collapsible Key Dates & Files */}
            <div className="pt-2 border-t border-surface-border">
              <button
                type="button"
                onClick={() => setShowDatesAndDocs((prev) => !prev)}
                className="w-full flex items-center justify-between p-4 rounded-xl bg-surface-subtle border border-surface-border hover:border-zinc-700 text-xs transition-colors"
              >
                <div className="flex items-center gap-2 text-left">
                  <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-semibold text-zinc-200">
                    Key Dates &amp; Uploaded Documents ({effectiveTimelineData.totalEvents ?? 0} dates
                    {(effectiveTimelineData.conflictingEventsCount || 0) > 0
                      ? `, ${effectiveTimelineData.conflictingEventsCount} conflicts`
                      : ""}
                    )
                  </span>
                </div>
                {showDatesAndDocs ? (
                  <ChevronUp className="w-4 h-4 text-zinc-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-zinc-400" />
                )}
              </button>

              {showDatesAndDocs && (
                <div className="mt-4 space-y-6">
                  <IntelligentTimeline
                    timelineData={effectiveTimelineData}
                    onInspectDocument={() => {}}
                  />
                  <DocumentTable
                    documents={transaction.documents || []}
                    transactionId={transaction.id}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Calculator & RERA Rules */}
        {activeTab === "calculator" && (
          <div className="space-y-6">
            <FinancialExposureCard
              financial={effectiveCommandCenterData.financialExposure}
              carpetAreaSqFt={transaction.property?.carpetAreaSqFt}
              superAreaSqFt={transaction.property?.superAreaSqFt}
              advertisedCarpetAreaSqFt={transaction.property?.advertisedCarpetAreaSqFt}
              onExploreExposure={() => setActiveTab("issues")}
            />
            <PlaybookRulesChecklist baseScore={transaction.healthScore || 74} />
          </div>
        )}

        {/* Tab 4: Ask AI */}
        {activeTab === "ask-ai" && (
          <div id="ask-clauseguard-workspace" data-testid="rag-tab-panel">
            <SemanticExplorationWorkspace transactionId={transaction.id} />
          </div>
        )}
      </div>

      {/* Ask AI Drawer (Cmd+K) */}
      <TransactionCopilotPanel
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        bundleId={transaction.id}
        onSelectCitation={() => {
          const firstRiskId =
            transaction.risks?.[0]?.id || transaction.inconsistencies?.[0]?.id;
          if (firstRiskId) setExplainFindingId(firstRiskId);
        }}
      />

      {/* Explainable Risk Drawer */}
      <ExplainableRiskDrawer
        isOpen={Boolean(explainFindingId)}
        onClose={() => setExplainFindingId(null)}
        bundleId={transaction.id}
        findingId={explainFindingId}
      />

      {/* Download Report / Executive Brief Modal */}
      <TransactionBriefModal
        isOpen={isBriefModalOpen}
        onClose={() => setIsBriefModalOpen(false)}
        bundleId={transaction.id}
      />
    </div>
  );
}
