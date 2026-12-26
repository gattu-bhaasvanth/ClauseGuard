"use client";

import React, { useState } from "react";
import { FinancialExposureBreakdown } from "@/types/copilot";
import {
  DollarSign,
  TrendingUp,
  AlertOctagon,
  Scale,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingDown,
  RotateCcw,
} from "lucide-react";
import { formatINR } from "@/lib/playbookStore";
import { cn } from "@/lib/utils";

interface FinancialExposureCardProps {
  financial: FinancialExposureBreakdown;
  onExploreExposure?: () => void;
  className?: string;
}

export const FinancialExposureCard: React.FC<FinancialExposureCardProps> = ({
  financial,
  onExploreExposure,
  className,
}) => {
  const fin = financial || ({} as any);

  // Interactive Simulator State
  const initialBaseConsideration =
    typeof fin.baseConsideration === "number" && fin.baseConsideration > 0
      ? fin.baseConsideration
      : 14250000;
  const [delayMonths, setDelayMonths] = useState<number>(12);
  const [consideration, setConsideration] = useState<number>(initialBaseConsideration);
  const [isSimulatorExpanded, setIsSimulatorExpanded] = useState<boolean>(true);

  // Dynamic Real-time Calculations
  const superAreaSqFt = 1820; // Standard for SkyView or base transaction
  const developerMonthlyCompensation = superAreaSqFt * 5; // Rs. 5 / sq.ft super area / month = Rs. 9,100
  const totalContractCompensation = developerMonthlyCompensation * delayMonths;

  // Statutory RERA benchmark: SBI MCLR (~8.75%) + 2% = 10.75% per annum simple interest
  const annualRERAInterestRate = 0.1075;
  const monthlyRERAStatutoryPayout = (consideration * annualRERAInterestRate) / 12;
  const totalRERAStatutoryPayout = Math.round(monthlyRERAStatutoryPayout * delayMonths);

  // Net Asymmetry / Financial Harm Gap
  const asymmetryGap = Math.max(0, totalRERAStatutoryPayout - totalContractCompensation);
  const monthlyAsymmetryGap = delayMonths > 0 ? Math.round(asymmetryGap / delayMonths) : 0;

  // Forfeiture simulation
  const earnestForfeitContract = Math.round(consideration * 0.2); // 20%
  const earnestForfeitRERAStatutoryCap = Math.round(consideration * 0.1); // 10% cap
  const excessEarnestRisk = earnestForfeitContract - earnestForfeitRERAStatutoryCap;

  // Area Shortfall impact (preserve dynamic backend value if present, including explicit 0)
  const areaDeficitCost = fin.areaDiscrepancyCostImpact ?? 0;

  // Total Capital at Risk (Live Simulated)
  const liveTotalAtRisk = asymmetryGap + excessEarnestRisk + areaDeficitCost;

  const reraRatio =
    totalRERAStatutoryPayout > 0
      ? (totalContractCompensation / totalRERAStatutoryPayout) * 100
      : 0;

  const handleResetSimulator = () => {
    setDelayMonths(12);
    setConsideration(initialBaseConsideration);
  };

  return (
    <div
      className={cn(
        "rounded-2xl bg-[#111622]/90 border border-zinc-800/90 p-5 sm:p-6 shadow-xl relative overflow-hidden space-y-5",
        className
      )}
    >
      {/* Background subtle radial glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <AlertOctagon className="w-5 h-5 text-rose-400" />
            <h3 className="text-base font-bold text-zinc-100 tracking-tight">
              Interactive Financial Exposure & Delay Simulator
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Live Real-Time Engine
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            Simulate possession handover delay & property consideration to quantify asymmetric contract exposure vs. RERA benchmarks
          </p>
        </div>

        {/* Dynamic Total Capital At Risk Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-baseline gap-2 bg-rose-500/10 border border-rose-500/25 px-4 py-2 rounded-xl shadow-sm">
            <span className="text-xs text-rose-400 font-semibold uppercase tracking-wide">
              Total Capital At Risk:
            </span>
            <span className="text-xl font-bold font-mono text-rose-300">
              {isSimulatorExpanded
                ? formatINR(liveTotalAtRisk)
                : fin.totalFinancialAtRiskFormatted || formatINR(liveTotalAtRisk)}
            </span>
          </div>

          <button
            onClick={() => setIsSimulatorExpanded(!isSimulatorExpanded)}
            className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors"
            title="Toggle Simulator Sliders"
            type="button"
          >
            <Sliders className="w-4 h-4 text-emerald-400" />
          </button>
        </div>
      </div>

      {/* INTERACTIVE DELAY & CONSIDERATION SIMULATOR PANEL */}
      {isSimulatorExpanded && (
        <div className="p-4 sm:p-5 rounded-xl bg-zinc-950/70 border border-zinc-800/90 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-zinc-800/80 text-xs">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-zinc-200">
                Scenario Simulation Controls
              </span>
              <span className="text-[10px] font-mono text-zinc-500">
                (Adjust parameters to recalculate contractual harm in real time)
              </span>
            </div>

            <button
              onClick={handleResetSimulator}
              className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1 font-mono self-start sm:self-auto"
              type="button"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Values</span>
            </button>
          </div>

          {/* Sliders Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Slider 1: Possession Delay in Months */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300 font-medium">
                  Simulated Possession Delay:
                </span>
                <span className="font-mono font-bold text-amber-400 text-sm bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  {delayMonths} Month{delayMonths === 1 ? "" : "s"}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="36"
                step="1"
                value={delayMonths}
                onChange={(e) => setDelayMonths(Number(e.target.value))}
                className="w-full accent-amber-500 h-2 bg-zinc-800 rounded-lg cursor-pointer"
              />
              <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                <span>0 Months (On Time)</span>
                <span>12 Mo (1 Year)</span>
                <span>24 Mo (2 Years)</span>
                <span>36 Mo (3 Years)</span>
              </div>

              {/* Quick Preset Chips */}
              <div className="flex items-center gap-1.5 pt-1">
                {[0, 6, 12, 18, 24, 36].map((m) => (
                  <button
                    key={m}
                    onClick={() => setDelayMonths(m)}
                    className={cn(
                      "text-[10px] font-mono px-2 py-0.5 rounded border transition-colors",
                      delayMonths === m
                        ? "bg-amber-500/20 border-amber-500/40 text-amber-300 font-bold"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                    )}
                    type="button"
                  >
                    {m}m
                  </button>
                ))}
              </div>
            </div>

            {/* Slider 2: Property Value / Total Consideration */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300 font-medium">
                  Property Value / Total Consideration:
                </span>
                <span className="font-mono font-bold text-emerald-400 text-sm bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {formatINR(consideration)}
                </span>
              </div>
              <input
                type="range"
                min="5000000"
                max="50000000"
                step="500000"
                value={consideration}
                onChange={(e) => setConsideration(Number(e.target.value))}
                className="w-full accent-emerald-500 h-2 bg-zinc-800 rounded-lg cursor-pointer"
              />
              <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                <span>₹50 Lakhs</span>
                <span>₹1.42 Cr (Actual)</span>
                <span>₹3.0 Cr</span>
                <span>₹5.0 Cr</span>
              </div>

              {/* Quick Preset Chips */}
              <div className="flex items-center gap-1.5 pt-1">
                {[
                  { label: "₹75L", val: 7500000 },
                  { label: "₹1.42Cr", val: 14250000 },
                  { label: "₹2.0Cr", val: 20000000 },
                  { label: "₹3.5Cr", val: 35000000 },
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={() => setConsideration(item.val)}
                    className={cn(
                      "text-[10px] font-mono px-2 py-0.5 rounded border transition-colors",
                      consideration === item.val
                        ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                    )}
                    type="button"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* DYNAMIC COMPARISON CHART & ASYMMETRY GAP */}
          <div className="p-4 rounded-xl bg-zinc-900/90 border border-zinc-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="font-bold text-zinc-200 flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-emerald-400" />
                <span>Contractual Payout vs. Statutory RERA Mandate for {delayMonths} Months Delay</span>
              </span>
              <span className="text-[11px] font-mono text-zinc-400">
                Super Area: 1,820 sq.ft • RERA Rate: 10.75% p.a.
              </span>
            </div>

            {/* Visual Dual Bars */}
            <div className="space-y-2.5">
              {/* Bar 1: Skewed Developer Payout */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-rose-400 flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span>Developer Contract Payout (Clause 8.2 @ ₹5/sq.ft/mo):</span>
                  </span>
                  <span className="font-bold text-rose-300">
                    {formatINR(totalContractCompensation)} ({reraRatio.toFixed(1)}% of statutory norm)
                  </span>
                </div>
                <div className="w-full bg-zinc-800/80 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-rose-600 to-rose-400 h-3 rounded-full transition-all duration-300 shadow-sm"
                    style={{ width: `${Math.min(100, Math.max(3, reraRatio))}%` }}
                  />
                </div>
              </div>

              {/* Bar 2: Statutory RERA Mandate */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-emerald-400 flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span>Statutory RERA Payout (Section 18 @ SBI MCLR + 2%):</span>
                  </span>
                  <span className="font-bold text-emerald-300">
                    {formatINR(totalRERAStatutoryPayout)} (100% Statutory Entitlement)
                  </span>
                </div>
                <div className="w-full bg-zinc-800/80 rounded-full h-3 overflow-hidden">
                  <div className="bg-gradient-to-r from-emerald-600 to-emerald-400 h-3 rounded-full w-full transition-all duration-300 shadow-sm" />
                </div>
              </div>
            </div>

            {/* Asymmetry Loss Callout Banner */}
            <div className="p-3 rounded-lg bg-rose-950/25 border border-rose-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="text-rose-400 font-bold uppercase tracking-wider text-[11px] block">
                  Net Buyer Loss / Asymmetry Deficit:
                </span>
                <p className="text-zinc-300 text-[11px]">
                  Under the current contract clause, you forfeit{" "}
                  <strong className="text-rose-300 font-mono">{formatINR(asymmetryGap)}</strong> in delay compensation over {delayMonths} months.
                </p>
              </div>

              <div className="bg-rose-500/15 border border-rose-500/30 px-3.5 py-1.5 rounded-lg text-right shrink-0">
                <span className="font-mono font-bold text-base text-rose-300 block">
                  -{formatINR(asymmetryGap)}
                </span>
                <span className="text-[10px] font-mono text-rose-400/90">
                  (-{formatINR(monthlyAsymmetryGap)} / month deficit)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4 DYNAMIC SUMMARY METRIC CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Metric 1: Consideration */}
        <div className="p-3.5 rounded-lg bg-zinc-900/60 border border-zinc-800/70">
          <span className="text-xs text-zinc-400 block mb-1">Base Consideration</span>
          <span className="text-lg font-bold font-mono text-zinc-100 block">
            {formatINR(consideration)}
          </span>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-zinc-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Unit Total Price</span>
          </div>
        </div>

        {/* Metric 2: Earnest Money Forfeiture Risk */}
        <div className="p-3.5 rounded-lg bg-rose-950/20 border border-rose-900/30">
          <span className="text-xs text-rose-300 block mb-1">Earnest Forfeiture (20%)</span>
          <span className="text-lg font-bold font-mono text-rose-300 block">
            {isSimulatorExpanded
              ? formatINR(earnestForfeitContract)
              : fin.earnestMoneyForfeitRiskFormatted || formatINR(earnestForfeitContract)}
          </span>
          <div className="mt-2 text-[11px] text-rose-400/90 font-mono">
            +{formatINR(excessEarnestRisk)} excess vs 10% RERA limit
          </div>
        </div>

        {/* Metric 3: Penalty Disparity */}
        <div className="p-3.5 rounded-lg bg-amber-950/20 border border-amber-900/30">
          <span className="text-xs text-amber-300 block mb-1">Penalty Imbalance</span>
          <div className="flex items-baseline gap-1.5 text-base font-bold font-mono text-amber-200">
            <span>{fin.delayInterestRateBuyer ?? 18}%</span>
            <span className="text-xs font-normal text-zinc-400">buyer vs</span>
            <span>{fin.delayCompensationRateDeveloper ?? 2.4}%</span>
            <span className="text-xs font-normal text-zinc-400">dev</span>
          </div>
          <div className="mt-2 text-[11px] text-amber-400/90 font-mono">
            {formatINR(monthlyAsymmetryGap)} / mo asymmetry
          </div>
        </div>

        {/* Metric 4: Area Valuation Deficit */}
        <div className="p-3.5 rounded-lg bg-zinc-900/60 border border-zinc-800/70">
          <span className="text-xs text-zinc-400 block mb-1">Carpet Area Shortfall Cost</span>
          <span className="text-lg font-bold font-mono text-zinc-100 block">
            {formatINR(areaDeficitCost)}
          </span>
          <div className="mt-2 text-[11px] text-zinc-400">
            {areaDeficitCost > 0 ? "70 sq.ft deficit detected" : "No area disparity detected"}
          </div>
        </div>
      </div>

      {/* Bottom Legal Benchmark Footer */}
      <div className="pt-3 border-t border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            Statutory Benchmark: RERA Section 13 caps booking earnest deposit to 10%, and Section 18 mandates SBI MCLR + 2% delay parity.
          </span>
        </div>
        {onExploreExposure && (
          <button
            onClick={onExploreExposure}
            className="text-emerald-400 hover:text-emerald-300 font-medium inline-flex items-center gap-1 transition-colors self-start sm:self-auto"
            type="button"
          >
            <span>Explain Financial Risks</span>
            <span>→</span>
          </button>
        )}
      </div>
    </div>
  );
};
