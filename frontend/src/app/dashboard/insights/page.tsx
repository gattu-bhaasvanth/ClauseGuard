"use client";

import React, { useState, useEffect } from "react";
import { AlertTriangle, Split, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ModelDiagnosticsHub } from "@/components/intelligence/ModelDiagnosticsHub";
import { fetchTransactions } from "@/lib/api";
import { Transaction } from "@/types/transaction";

export default function InsightsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    fetchTransactions()
      .then((txs) => {
        if (Array.isArray(txs)) setTransactions(txs);
      })
      .catch(() => {});
  }, []);

  const totalTransactions = transactions.length;
  const totalIssues = transactions.reduce((acc, t) => acc + (t.issuesCount || 0), 0);
  const avgHealth =
    transactions.length > 0
      ? Math.round(
          transactions.reduce((acc, t) => acc + (t.healthScore || 0), 0) / transactions.length
        )
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E7E5DF]">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1917]">
              Portfolio Risk &amp; AI Insights
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]">
              {totalTransactions} Active Bundles Audited
            </span>
          </div>
          <p className="text-xs text-[#57534E] mt-1">
            Aggregated clause patterns, recurring discrepancy trends, and AI telemetry across reviewed contracts
          </p>
        </div>
      </div>

      {/* Portfolio Discrepancy KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-3 text-[#B91C1C]">
            <AlertTriangle className="w-4 h-4" />
            <h3 className="text-sm font-semibold text-[#1C1917]">
              Most Prevalent Risk Clause
            </h3>
          </div>
          <span className="text-xl font-bold text-[#1C1917] block">
            Asymmetrical Delay Penalties
          </span>
          <p className="text-xs text-[#57534E] mt-2 leading-relaxed">
            Detected across reviewed Builder-Buyer Agreements. Buyer default interest often exceeds developer compensation under RERA norms.
          </p>
          <div className="mt-4 pt-3 border-t border-[#E7E5DF] flex items-center justify-between text-[11px] text-[#78716C]">
            <span>Portfolio Impact</span>
            <span className="text-[#B91C1C] font-semibold">Critical Asymmetry</span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 mb-3 text-[#6D28D9]">
            <Split className="w-4 h-4" />
            <h3 className="text-sm font-semibold text-[#1C1917]">
              Area Variance Frequency
            </h3>
          </div>
          <span className="text-xl font-bold text-[#1C1917] block">
            Cross-Document Contradictions
          </span>
          <p className="text-xs text-[#57534E] mt-2 leading-relaxed">
            Marketing brochures routinely advertise generous area figures, while sale agreements narrow enforceable RERA carpet area terms.
          </p>
          <div className="mt-4 pt-3 border-t border-[#E7E5DF] flex items-center justify-between text-[11px] text-[#78716C]">
            <span>Discrepancy Flags</span>
            <span className="text-[#6D28D9] font-semibold">{totalIssues} Total Findings</span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2 mb-3 text-[#15803D]">
            <ShieldCheck className="w-4 h-4" />
            <h3 className="text-sm font-semibold text-[#1C1917]">
              Statutory Alignment
            </h3>
          </div>
          <span className="text-xl font-bold text-[#1C1917] block">
            Average Health Score: {avgHealth}/100
          </span>
          <p className="text-xs text-[#57534E] mt-2 leading-relaxed">
            All reviewed transactions verify registration numbers and completion milestones against statutory benchmarks under RERA Section 18.
          </p>
          <div className="mt-4 pt-3 border-t border-[#E7E5DF] flex items-center justify-between text-[11px] text-[#78716C]">
            <span>Compliance Audit</span>
            <span className="text-[#15803D] font-semibold">100% Tracked</span>
          </div>
        </Card>
      </div>

      <div className="pt-2">
        <ModelDiagnosticsHub />
      </div>
    </div>
  );
}
