"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Layers,
  FileText,
  AlertTriangle,
  ArrowRight,
  Eye,
  Search,
  X,
  CheckCircle2,
} from "lucide-react";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { RecentTransactionsTable } from "@/components/dashboard/RecentTransactionsTable";
import { TransactionHealthScore } from "@/components/dashboard/TransactionHealthScore";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SeverityBadge } from "@/components/shared/SeverityBadge";
import { Transaction } from "@/types/transaction";
import { fetchTransactions, fetchTransactionById } from "@/lib/api";

const SEVERITY_ORDER: Record<string, number> = {
  CRITICAL: 4,
  HIGH: 3,
  MEDIUM: 2,
  LOW: 1,
};

export default function DashboardOverviewPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [featuredDetail, setFeaturedDetail] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let active = true;
    fetchTransactions()
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data)) {
          setTransactions(data);

          if (data.length > 0) {
            // Select the highest-risk transaction (lowest health score, tie-broken by issuesCount)
            const sortedByRisk = [...data].sort((a, b) => {
              const scoreDiff = (a.healthScore ?? 100) - (b.healthScore ?? 100);
              if (scoreDiff !== 0) return scoreDiff;
              return (b.issuesCount ?? 0) - (a.issuesCount ?? 0);
            });
            const topTarget = sortedByRisk[0];
            if (topTarget?.id) {
              fetchTransactionById(topTarget.id)
                .then((detail) => {
                  if (active && detail) setFeaturedDetail(detail);
                })
                .catch(() => {});
            }
          }
        }
      })
      .catch((err) => console.error("Failed to load transactions for overview:", err))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredTransactions = useMemo(() => {
    if (!searchTerm.trim()) return transactions;
    const q = searchTerm.trim().toLowerCase();
    return transactions.filter((t) => {
      const project = (t.property?.project || "").toLowerCase();
      const developer = (t.property?.developer || "").toLowerCase();
      const unit = (t.property?.unit || "").toLowerCase();
      const title = (t.title || "").toLowerCase();
      const location = (t.property?.location || "").toLowerCase();
      return (
        project.includes(q) ||
        developer.includes(q) ||
        unit.includes(q) ||
        title.includes(q) ||
        location.includes(q)
      );
    });
  }, [transactions, searchTerm]);

  const activeCount = transactions.length;
  const totalDocs = transactions.reduce((acc, t) => acc + (t.documentsCount || 0), 0);
  const totalIssues = transactions.reduce((acc, t) => acc + (t.issuesCount || 0), 0);

  const fallbackTarget = transactions[0];
  const featuredId = featuredDetail?.id || fallbackTarget?.id || "skyview-a1204";
  const featuredProject =
    featuredDetail?.property?.project || fallbackTarget?.property?.project || "";
  const featuredUnit =
    featuredDetail?.property?.unit || fallbackTarget?.property?.unit || "";
  const featuredLabel =
    featuredProject && featuredUnit
      ? `${featuredProject} (${featuredUnit})`
      : featuredDetail?.title || fallbackTarget?.title || "Active Bundle";
  const featuredScore =
    featuredDetail?.healthScore ?? fallbackTarget?.healthScore ?? 100;

  const clauses: any[] = featuredDetail?.clauses || [];
  const totalClauses = Math.max(
    1,
    clauses.length ||
      (featuredDetail?.inconsistencies?.length || 0) +
        (featuredDetail?.risks?.length || 0) +
        10
  );
  const verifiedCount =
    clauses.length > 0
      ? clauses.filter((c) => c.status === "VERIFIED").length
      : Math.max(0, totalClauses - (featuredDetail?.issuesCount || 0));
  const reviewCount =
    clauses.length > 0
      ? clauses.filter((c) => c.status === "REVIEW_REQUIRED" || c.status === "INCONSISTENCY").length
      : featuredDetail?.inconsistencies?.length || 0;
  const criticalCount =
    clauses.length > 0
      ? clauses.filter((c) => c.status === "RISK").length
      : featuredDetail?.risks?.length || 0;

  const topInconsistency = useMemo(() => {
    const list = featuredDetail?.inconsistencies || [];
    if (!list.length) return null;
    return [...list].sort(
      (a, b) => (SEVERITY_ORDER[b.severity] || 0) - (SEVERITY_ORDER[a.severity] || 0)
    )[0];
  }, [featuredDetail]);

  const topRisk = useMemo(() => {
    const list = featuredDetail?.risks || [];
    if (!list.length) return null;
    return [...list].sort(
      (a, b) => (SEVERITY_ORDER[b.severity] || 0) - (SEVERITY_ORDER[a.severity] || 0)
    )[0];
  }, [featuredDetail]);

  const activeSpotlight = topInconsistency || topRisk;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#E7E5DF]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1C1917]">
            Your Property Transactions
          </h1>
          <p className="text-xs text-[#57534E] mt-1">
            Real-estate transaction bundles and cross-document intelligence reports
          </p>
        </div>

        {transactions.length > 0 && (
          <div className="flex items-center gap-3">
            <Link href={`/dashboard/transactions/${featuredId}`}>
              <Button variant="secondary" size="sm" className="gap-1.5 text-xs">
                <Eye className="w-3.5 h-3.5 text-[#14532D]" />
                <span>Highest Risk: {featuredLabel}</span>
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Summary Cards Grid (3 KPI cards with 3D Tilt) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          title="Active Transactions"
          value={activeCount}
          subtitle={`${activeCount} under active contract review`}
          icon={Layers}
          badgeText="Active"
          badgeType="emerald"
        />
        <MetricCard
          title="Documents Analyzed"
          value={totalDocs}
          subtitle="Agreements, letters, and brochures"
          icon={FileText}
          badgeText="Indexed"
          badgeType="neutral"
        />
        <MetricCard
          title="Potential Issues"
          value={totalIssues}
          subtitle="Inconsistencies & risk clauses"
          icon={AlertTriangle}
          badgeText="Requires Review"
          badgeType="amber"
        />
      </div>

      {/* Featured Highest-Risk Transaction Spotlight & Tactile 3D Health Dial */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TransactionHealthScore
          score={featuredScore}
          totalClauses={totalClauses}
          verifiedCount={verifiedCount}
          reviewCount={reviewCount}
          criticalCount={criticalCount}
          className="lg:col-span-1"
        />

        <Card className="lg:col-span-2 p-5 flex flex-col justify-between">
          {loading && !featuredDetail ? (
            <div className="flex flex-col items-center justify-center text-center py-10 space-y-2">
              <p className="text-xs font-medium text-[#57534E]">
                Loading live transaction health spotlight...
              </p>
            </div>
          ) : activeSpotlight ? (
            <>
              <div>
                <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <SeverityBadge
                      type={
                        topInconsistency
                          ? "POTENTIAL_INCONSISTENCY"
                          : activeSpotlight.severity || "HIGH"
                      }
                    />
                    <span className="text-xs font-semibold text-[#1C1917]">
                      Top Priority {topInconsistency ? "Discrepancy" : "Risk"} ({featuredLabel})
                    </span>
                  </div>
                  <span className="text-[10px] text-[#78716C] font-mono">
                    {topInconsistency ? "Cross-Document Comparison" : "Contract Clause Audit"}
                  </span>
                </div>

                <h3 className="text-sm font-semibold text-[#1C1917] mb-1">
                  {activeSpotlight.title}
                </h3>
                <p className="text-xs text-[#57534E] mb-4 leading-relaxed">
                  {activeSpotlight.description || activeSpotlight.explanation}
                </p>

                {topInconsistency ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF]">
                      <span className="text-[10px] text-[#78716C] font-semibold uppercase block mb-1 truncate">
                        {topInconsistency.primaryEvidence?.documentName || "Source 1"}{" "}
                        (Pg {topInconsistency.primaryEvidence?.pageNumber || 1})
                      </span>
                      <p className="italic text-[#57534E] text-[11px] line-clamp-3">
                        &ldquo;{topInconsistency.primaryEvidence?.excerpt}&rdquo;
                      </p>
                    </div>

                    <div className="p-3 rounded-lg bg-[#FEF2F2]/75 border border-[#FECACA]">
                      <span className="text-[10px] text-[#B91C1C] font-semibold uppercase block mb-1 truncate">
                        {topInconsistency.secondaryEvidence?.documentName || "Agreement"}{" "}
                        (Pg {topInconsistency.secondaryEvidence?.pageNumber || 1}
                        {topInconsistency.secondaryEvidence?.clauseNumber
                          ? `, ${topInconsistency.secondaryEvidence.clauseNumber}`
                          : ""})
                      </span>
                      <p className="italic text-[#1C1917] text-[11px] line-clamp-3">
                        &ldquo;{topInconsistency.secondaryEvidence?.excerpt}&rdquo;
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF]">
                      <span className="text-[10px] text-[#78716C] font-semibold uppercase block mb-1 truncate">
                        {topRisk.citation?.documentName || "Agreement"} (
                        {topRisk.citation?.clauseNumber ||
                          `Page ${topRisk.citation?.pageNumber || 1}`}
                        )
                      </span>
                      <p className="italic text-[#57534E] text-[11px] line-clamp-3">
                        &ldquo;{topRisk.citation?.excerpt || topRisk.explanation}&rdquo;
                      </p>
                    </div>

                    <div className="p-3 rounded-lg bg-[#FFFBEB] border border-[#FDE68A]">
                      <span className="text-[10px] text-[#B45309] font-semibold uppercase block mb-1">
                        Recommended Action
                      </span>
                      <p className="text-[#1C1917] text-[11px] line-clamp-3">
                        {topRisk.recommendationNote ||
                          topRisk.impact ||
                          "Negotiate amendment before signing."}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4 mt-4 border-t border-[#E7E5DF] flex items-center justify-between gap-3 flex-wrap">
                <span className="text-xs text-[#78716C] line-clamp-1">
                  {activeSpotlight.impact ||
                    "Review full transaction findings for quantified financial impact."}
                </span>
                <Link href={`/dashboard/transactions/${featuredId}`}>
                  <Button variant="secondary" size="sm" className="gap-1.5 text-xs shrink-0">
                    <span>Inspect Transaction Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-8 space-y-3">
              <CheckCircle2 className="w-8 h-8 text-[#15803D]" />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#1C1917]">
                  {transactions.length === 0
                    ? "No Transactions Yet"
                    : `No Discrepancies or High Risks Detected (${featuredLabel})`}
                </h3>
                <p className="text-xs text-[#57534E] max-w-md">
                  {transactions.length === 0
                    ? "Upload a transaction bundle to uncover cross-document mismatches and clause risks."
                    : "Analyzed clauses in this transaction bundle align with RERA standards."}
                </p>
              </div>
              <Link
                href={
                  transactions.length === 0
                    ? "/dashboard/transactions/new"
                    : `/dashboard/transactions/${featuredId}`
                }
              >
                <Button variant="secondary" size="sm" className="gap-1.5 text-xs">
                  <span>
                    {transactions.length === 0
                      ? "Analyze a Transaction"
                      : "Inspect Transaction Details"}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          )}
        </Card>
      </div>

      {/* Inline Search + Consolidated Transactions Table */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search transactions by project, developer, unit, or city..."
            className="w-full pl-9 pr-9 py-2 rounded-lg bg-white border border-[#E7E5DF] text-xs text-[#1C1917] placeholder:text-[#78716C] shadow-sm focus:outline-none focus:border-[#14532D] transition-colors"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917] transition-colors"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <RecentTransactionsTable
          transactions={filteredTransactions}
          maxRows={searchTerm.trim() || showAll ? undefined : 5}
          totalCount={filteredTransactions.length}
          showingAll={showAll}
          onToggleShowAll={() => setShowAll((prev) => !prev)}
        />
      </div>
    </div>
  );
}
