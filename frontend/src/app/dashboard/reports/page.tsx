"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  FileSpreadsheet,
  Download,
  Loader2,
  Search,
  X,
  FileText,
  ArrowUpRight,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { LegalDisclaimerNotice } from "@/components/shared/LegalDisclaimerNotice";
import { API_BASE, fetchTransactions } from "@/lib/api";
import { Transaction } from "@/types/transaction";

interface TransactionReportGroup {
  transactionId: string;
  projectName: string;
  unit: string;
  healthScore: number;
  findingsSummary: string;
  documentsSummary: string;
}

const INITIAL_LIMIT = 5;

export default function ReportsPage() {
  const [groups, setGroups] = useState<TransactionReportGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);

  useEffect(() => {
    fetchTransactions()
      .then((txs: Transaction[]) => {
        if (Array.isArray(txs) && txs.length > 0) {
          const mapped: TransactionReportGroup[] = txs.map((tx) => {
            const proj = tx.property?.project || tx.title || "Property";
            const unt = tx.property?.unit || "";
            const incCount = tx.inconsistenciesCount || tx.inconsistencies?.length || 0;
            const riskCount = tx.risksCount || tx.risks?.length || 0;
            const totalIssues = tx.issuesCount || incCount + riskCount;
            const docCount = tx.documentsCount || tx.documents?.length || 0;

            return {
              transactionId: tx.id,
              projectName: proj,
              unit: unt,
              healthScore: tx.healthScore ?? 74,
              findingsSummary:
                incCount || riskCount
                  ? `${incCount} Inconsistencies • ${riskCount} Risks`
                  : `${totalIssues} Flagged Findings`,
              documentsSummary: `${docCount} Document${docCount === 1 ? "" : "s"} Audited`,
            };
          });
          setGroups(mapped);
          return;
        }

        setGroups([
          {
            transactionId: "skyview-a1204",
            projectName: "SkyView Residency",
            unit: "Flat A-1204",
            healthScore: 74,
            findingsSummary: "2 Inconsistencies • 4 Risks",
            documentsSummary: "3 Documents Audited",
          },
        ]);
      })
      .catch(() => {
        setGroups([
          {
            transactionId: "skyview-a1204",
            projectName: "SkyView Residency",
            unit: "Flat A-1204",
            healthScore: 74,
            findingsSummary: "2 Inconsistencies • 4 Risks",
            documentsSummary: "3 Documents Audited",
          },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredGroups = useMemo(() => {
    if (!searchTerm.trim()) return groups;
    const q = searchTerm.trim().toLowerCase();
    return groups.filter(
      (g) =>
        g.projectName.toLowerCase().includes(q) ||
        g.unit.toLowerCase().includes(q) ||
        g.transactionId.toLowerCase().includes(q)
    );
  }, [groups, searchTerm]);

  const visibleGroups = useMemo(() => {
    if (searchTerm.trim() || showAll) return filteredGroups;
    return filteredGroups.slice(0, INITIAL_LIMIT);
  }, [filteredGroups, searchTerm, showAll]);

  const handleDownload = async (transactionId: string, type: "AUDIT" | "BRIEF") => {
    const key = `${transactionId}-${type}`;
    setDownloadingKey(key);
    const endpoint =
      type === "BRIEF"
        ? `${API_BASE}/transactions/${transactionId}/copilot/brief/pdf`
        : `${API_BASE}/transactions/${transactionId}/report/pdf`;

    try {
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ClauseGuard_${type}_${transactionId}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      window.open(endpoint, "_blank");
    } finally {
      setDownloadingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Transaction Audit Reports
            </h1>
            {!loading && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {groups.length} {groups.length === 1 ? "bundle" : "bundles"}
              </span>
            )}
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Exportable audit reports and executive briefs grouped by transaction
          </p>
        </div>

        <Link href="/dashboard/transactions">
          <Button variant="secondary" size="sm" className="text-xs">
            <span>View All Workspaces</span>
          </Button>
        </Link>
      </div>

      {/* Search / Filter Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter reports by project name, unit, or transaction ID..."
          className="w-full pl-9 pr-9 py-2 rounded-lg bg-surface border border-surface-border text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 transition-colors"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-20 text-center space-y-2 rounded-xl bg-surface border border-surface-border">
          <Loader2 className="w-6 h-6 text-emerald-400 animate-spin mx-auto" />
          <p className="text-xs text-zinc-400">Loading audit report registry from backend...</p>
        </div>
      ) : visibleGroups.length === 0 ? (
        <div className="py-16 text-center space-y-2 rounded-xl bg-surface border border-surface-border">
          <p className="text-xs text-zinc-300 font-medium">
            No reports found matching &ldquo;{searchTerm}&rdquo;
          </p>
          <p className="text-[11px] text-zinc-500">
            Try clearing the filter or create a new transaction.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleGroups.map((group) => {
            const auditKey = `${group.transactionId}-AUDIT`;
            const briefKey = `${group.transactionId}-BRIEF`;

            return (
              <Card
                key={group.transactionId}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-zinc-700 transition-all"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-surface-subtle border border-surface-border flex items-center justify-center text-emerald-400 flex-shrink-0">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-zinc-100 truncate">
                        {group.projectName}
                        {group.unit ? ` — ${group.unit}` : ""}
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Health {group.healthScore}/100
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400 mt-1">
                      <span>{group.findingsSummary}</span>
                      <span>•</span>
                      <span className="font-mono text-zinc-500">{group.documentsSummary}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                  <Link href={`/dashboard/transactions/${group.transactionId}`}>
                    <Button variant="secondary" size="sm" className="text-xs gap-1">
                      <span>View Online</span>
                      <ArrowUpRight className="w-3 h-3 text-zinc-400" />
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(group.transactionId, "AUDIT")}
                    disabled={downloadingKey === auditKey}
                    className="text-xs gap-1.5"
                  >
                    {downloadingKey === auditKey ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>Audit PDF</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(group.transactionId, "BRIEF")}
                    disabled={downloadingKey === briefKey}
                    className="text-xs gap-1.5"
                  >
                    {downloadingKey === briefKey ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>Brief PDF</span>
                  </Button>
                </div>
              </Card>
            );
          })}

          {!searchTerm.trim() && filteredGroups.length > INITIAL_LIMIT && (
            <div className="pt-1 flex justify-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAll((prev) => !prev)}
                className="text-xs text-zinc-400 hover:text-zinc-200"
              >
                {showAll
                  ? `Show fewer transactions`
                  : `Show all ${filteredGroups.length} transactions`}
              </Button>
            </div>
          )}
        </div>
      )}

      <LegalDisclaimerNotice variant="banner" />
    </div>
  );
}
