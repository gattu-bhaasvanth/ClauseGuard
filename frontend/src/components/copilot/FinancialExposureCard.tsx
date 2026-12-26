"use client";

import React, { useState, useEffect } from "react";
import { FinancialExposureBreakdown } from "@/types/copilot";
import {
  AlertOctagon,
  Scale,
  ShieldCheck,
  Sliders,
  RotateCcw,
} from "lucide-react";
import { formatINR } from "@/lib/playbookStore";
import { cn } from "@/lib/utils";

interface FinancialExposureCardProps {
  financial: FinancialExposureBreakdown;
  carpetAreaSqFt?: number;
  superAreaSqFt?: number;
  advertisedCarpetAreaSqFt?: number;
  onExploreExposure?: () => void;
  className?: string;
}

function formatSliderShortINR(amount: number): string {
  if (!amount || amount <= 0) return "₹0";
  if (amount >= 10000000) {
    const crores = amount / 10000000;
    return `₹${Number(crores.toFixed(2))} Cr`;
  }
  if (amount >= 100000) {
    const lakhs = amount / 100000;
    return `₹${Number(lakhs.toFixed(1))}L`;
  }
  return formatINR(amount);
}

export const FinancialExposureCard: React.FC<FinancialExposureCardProps> = ({
  financial,
  carpetAreaSqFt,
  superAreaSqFt,
  advertisedCarpetAreaSqFt,
  onExploreExposure,
  className,
}) => {
  const fin = financial || ({} as any);

  const initialBaseConsideration =
    typeof fin.baseConsideration === "number" && fin.baseConsideration > 0
      ? fin.baseConsideration
      : 14250000;
  const [delayMonths, setDelayMonths] = useState<number>(12);
  const [consideration, setConsideration] = useState<number>(initialBaseConsideration);
  const [hasEditedConsideration, setHasEditedConsideration] = useState<boolean>(false);
  const [isSimulatorExpanded, setIsSimulatorExpanded] = useState<boolean>(true);

  useEffect(() => {
    if (!hasEditedConsideration && typeof fin.baseConsideration === "number" && fin.baseConsideration > 0) {
      setConsideration(fin.baseConsideration);
    }
  }, [fin.baseConsideration, hasEditedConsideration]);

  // Resolve actual property area dynamically (never hardcode 1,820 when actual area exists)
  const resolvedCarpetArea =
    typeof carpetAreaSqFt === "number" && carpetAreaSqFt > 0 ? carpetAreaSqFt : undefined;
  const resolvedSuperArea =
    typeof superAreaSqFt === "number" && superAreaSqFt > 0 ? superAreaSqFt : undefined;

  const effectiveAreaSqFt = resolvedCarpetArea ?? resolvedSuperArea ?? 1820;
  const areaMetricLabel = resolvedSuperArea && resolvedCarpetArea
    ? `Carpet Area: ${resolvedCarpetArea.toLocaleString("en-IN")} sq.ft • Super Area: ${resolvedSuperArea.toLocaleString("en-IN")} sq.ft`
    : resolvedCarpetArea
    ? `Carpet Area: ${resolvedCarpetArea.toLocaleString("en-IN")} sq.ft`
    : resolvedSuperArea
    ? `Super Area: ${resolvedSuperArea.toLocaleString("en-IN")} sq.ft`
    : "Area: 1,820 sq.ft";

  const payoutCalcAreaSqFt = resolvedCarpetArea ?? resolvedSuperArea ?? 1820;
  const developerMonthlyCompensation = payoutCalcAreaSqFt * 5;
  const totalContractCompensation = developerMonthlyCompensation * delayMonths;

  // Statutory RERA benchmark: SBI MCLR (~8.75%) + 2% = 10.75% per annum simple interest
  const annualRERAInterestRate = 0.1075;
  const monthlyRERAStatutoryPayout = (consideration * annualRERAInterestRate) / 12;
  const totalRERAStatutoryPayout = Math.round(monthlyRERAStatutoryPayout * delayMonths);

  const asymmetryGap = Math.max(0, totalRERAStatutoryPayout - totalContractCompensation);
  const monthlyAsymmetryGap = delayMonths > 0 ? Math.round(asymmetryGap / delayMonths) : 0;

  const earnestForfeitContract = Math.round(consideration * 0.2);
  const earnestForfeitRERAStatutoryCap = Math.round(consideration * 0.1);
  const excessEarnestRisk = earnestForfeitContract - earnestForfeitRERAStatutoryCap;

  const areaDeficitCost = fin.areaDiscrepancyCostImpact ?? 0;
  const computedAreaDeficitSqFt =
    advertisedCarpetAreaSqFt && resolvedCarpetArea && advertisedCarpetAreaSqFt > resolvedCarpetArea
      ? Math.round(advertisedCarpetAreaSqFt - resolvedCarpetArea)
      : 0;

  const liveTotalAtRisk = asymmetryGap + excessEarnestRisk + areaDeficitCost;

  const reraRatio =
    totalRERAStatutoryPayout > 0
      ? (totalContractCompensation / totalRERAStatutoryPayout) * 100
      : 0;

  const actualMarkerLabel = `${formatSliderShortINR(initialBaseConsideration)} (Actual)`;
  const presetOptions = [
    { label: "₹75L", val: 7500000 },
    { label: formatSliderShortINR(initialBaseConsideration).replace(" ", ""), val: initialBaseConsideration },
    { label: "₹2.0Cr", val: 20000000 },
    { label: "₹3.5Cr", val: 35000000 },
  ].filter(
    (item, idx, arr) => arr.findIndex((other) => other.val === item.val) === idx
  );

  const handleResetSimulator = () => {
    setDelayMonths(12);
    setHasEditedConsideration(false);
    setConsideration(initialBaseConsideration);
  };

  return (
    <div
      className={cn(
        "rounded-2xl bg-[#111622]/90 border border-zinc-800/90 p-5 sm:p-6 shadow-xl relative overflow-hidden space-y-5",
        className
      )}
    >
      <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <AlertOctagon className="w-5 h-5 text-rose-400" />
            <h3 className="text-base font-bold text-zinc-100 tracking-tight">
              Delay &amp; Financial Risk Simulator
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Live Calculator
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            See how possession delays and forfeiture clauses impact your money compared to RERA protection rules
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-baseline gap-2 bg-rose-500/10 border border-rose-500/25 px-4 py-2 rounded-xl shadow-sm">
            <span className="text-xs text-rose-400 font-semibold uppercase tracking-wide">
              Money at Risk:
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

      {/* Interactive Sliders */}
      {isSimulatorExpanded && (
        <div className="p-4 sm:p-5 rounded-xl bg-zinc-950/70 border border-zinc-800/90 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-zinc-800/80 text-xs">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-zinc-200">
                Adjust Delay &amp; Property Price
              </span>
            </div>

            <button
              onClick={handleResetSimulator}
              className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1 font-mono self-start sm:self-auto"
              type="button"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset to Actual</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Slider 1: Delay */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300 font-medium">
                  Possession Delay:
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
                <span>0 Months</span>
                <span>12 Mo</span>
                <span>24 Mo</span>
                <span>36 Mo</span>
              </div>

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

            {/* Slider 2: Property Price */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-300 font-medium">
                  Property Price:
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
                onChange={(e) => {
                  setHasEditedConsideration(true);
                  setConsideration(Number(e.target.value));
                }}
                className="w-full accent-emerald-500 h-2 bg-zinc-800 rounded-lg cursor-pointer"
              />
              <div className="flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                <span>₹50 Lakhs</span>
                <span className="text-emerald-400/90">{actualMarkerLabel}</span>
                <span>₹3.0 Cr</span>
                <span>₹5.0 Cr</span>
              </div>

              <div className="flex items-center gap-1.5 pt-1 flex-wrap">
                {presetOptions.map((item) => (
                  <button
                    key={item.val}
                    onClick={() => {
                      setHasEditedConsideration(true);
                      setConsideration(item.val);
                    }}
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

          {/* Comparison Chart */}
          <div className="p-4 rounded-xl bg-zinc-900/90 border border-zinc-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="font-bold text-zinc-200 flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-emerald-400" />
                <span>Contract Payout vs. RERA Entitlement ({delayMonths} Months Delay)</span>
              </span>
              <span className="text-[11px] font-mono text-zinc-400">
                {areaMetricLabel} • RERA Rate: 10.75% p.a.
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-rose-400 flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span>Builder Contract Payout (@ ₹5/sq.ft/mo on {effectiveAreaSqFt.toLocaleString("en-IN")} sq.ft):</span>
                  </span>
                  <span className="font-bold text-rose-300">
                    {formatINR(totalContractCompensation)} ({reraRatio.toFixed(1)}% of RERA norm)
                  </span>
                </div>
                <div className="w-full bg-zinc-800/80 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-rose-600 to-rose-400 h-3 rounded-full transition-all duration-300 shadow-sm"
                    style={{ width: `${Math.min(100, Math.max(3, reraRatio))}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-emerald-400 flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span>RERA Standard Compensation (SBI MCLR + 2%):</span>
                  </span>
                  <span className="font-bold text-emerald-300">
                    {formatINR(totalRERAStatutoryPayout)} (100% Fair Share)
                  </span>
                </div>
                <div className="w-full bg-zinc-800/80 rounded-full h-3 overflow-hidden">
                  <div className="bg-gradient-to-r from-emerald-600 to-emerald-400 h-3 rounded-full w-full transition-all duration-300 shadow-sm" />
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-rose-950/25 border border-rose-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="text-rose-400 font-bold uppercase tracking-wider text-[11px] block">
                  Money You Lose in Delay Compensation:
                </span>
                <p className="text-zinc-300 text-[11px]">
                  Under the contract wording, you miss out on{" "}
                  <strong className="text-rose-300 font-mono">{formatINR(asymmetryGap)}</strong> over {delayMonths} months of delay.
                </p>
              </div>

              <div className="bg-rose-500/15 border border-rose-500/30 px-3.5 py-1.5 rounded-lg text-right shrink-0">
                <span className="font-mono font-bold text-base text-rose-300 block">
                  -{formatINR(asymmetryGap)}
                </span>
                <span className="text-[10px] font-mono text-rose-400/90">
                  (-{formatINR(monthlyAsymmetryGap)} / month shortfall)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-3.5 rounded-lg bg-zinc-900/60 border border-zinc-800/70">
          <span className="text-xs text-zinc-400 block mb-1">Property Price</span>
          <span className="text-lg font-bold font-mono text-zinc-100 block">
            {formatINR(consideration)}
          </span>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-zinc-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Total Agreed Price</span>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-rose-950/20 border border-rose-900/30">
          <span className="text-xs text-rose-300 block mb-1">Forfeiture Risk (20%)</span>
          <span className="text-lg font-bold font-mono text-rose-300 block">
            {isSimulatorExpanded
              ? formatINR(earnestForfeitContract)
              : fin.earnestMoneyForfeitRiskFormatted || formatINR(earnestForfeitContract)}
          </span>
          <div className="mt-2 text-[11px] text-rose-400/90 font-mono">
            +{formatINR(excessEarnestRisk)} above 10% RERA cap
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-amber-950/20 border border-amber-900/30">
          <span className="text-xs text-amber-300 block mb-1">Penalty Imbalance</span>
          <div className="flex items-baseline gap-1.5 text-base font-bold font-mono text-amber-200">
            <span>{fin.delayInterestRateBuyer ?? 18}%</span>
            <span className="text-xs font-normal text-zinc-400">buyer vs</span>
            <span>{fin.delayCompensationRateDeveloper ?? 2.4}%</span>
            <span className="text-xs font-normal text-zinc-400">builder</span>
          </div>
          <div className="mt-2 text-[11px] text-amber-400/90 font-mono">
            {formatINR(monthlyAsymmetryGap)} / mo gap
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-zinc-900/60 border border-zinc-800/70">
          <span className="text-xs text-zinc-400 block mb-1">Carpet Area Loss</span>
          <span className="text-lg font-bold font-mono text-zinc-100 block">
            {formatINR(areaDeficitCost)}
          </span>
          <div className="mt-2 text-[11px] text-zinc-400">
            {computedAreaDeficitSqFt > 0
              ? `${computedAreaDeficitSqFt} sq.ft deficit detected`
              : areaDeficitCost > 0
              ? "Area shortfall detected"
              : "No area shortfall detected"}
          </div>
        </div>
      </div>

      {/* Bottom Legal Benchmark Footer */}
      <div className="pt-3 border-t border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            RERA Section 13 caps booking forfeiture at 10%, and Section 18 requires equal delay interest (SBI MCLR + 2%).
          </span>
        </div>
        {onExploreExposure && (
          <button
            onClick={onExploreExposure}
            className="text-emerald-400 hover:text-emerald-300 font-medium inline-flex items-center gap-1 transition-colors self-start sm:self-auto"
            type="button"
          >
            <span>View Flagged Clauses</span>
            <span>→</span>
          </button>
        )}
      </div>
    </div>
  );
};
