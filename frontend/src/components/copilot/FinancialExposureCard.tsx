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

  const resolvedCarpetArea =
    typeof carpetAreaSqFt === "number" && carpetAreaSqFt > 0 ? carpetAreaSqFt : undefined;
  const resolvedSuperArea =
    typeof superAreaSqFt === "number" && superAreaSqFt > 0 ? superAreaSqFt : undefined;

  const effectiveAreaSqFt = resolvedCarpetArea ?? resolvedSuperArea ?? 1820;
  const areaMetricLabel =
    resolvedSuperArea && resolvedCarpetArea
      ? `Carpet Area: ${resolvedCarpetArea.toLocaleString("en-IN")} sq.ft • Super Area: ${resolvedSuperArea.toLocaleString("en-IN")} sq.ft`
      : resolvedCarpetArea
      ? `Carpet Area: ${resolvedCarpetArea.toLocaleString("en-IN")} sq.ft`
      : resolvedSuperArea
      ? `Super Area: ${resolvedSuperArea.toLocaleString("en-IN")} sq.ft`
      : "Area: 1,820 sq.ft";

  const payoutCalcAreaSqFt = resolvedCarpetArea ?? resolvedSuperArea ?? 1820;
  const developerMonthlyCompensation = payoutCalcAreaSqFt * 5;
  const totalContractCompensation = developerMonthlyCompensation * delayMonths;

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
        "rounded-2xl bg-white border border-[#E7E5DF] p-5 sm:p-6 shadow-paper relative overflow-hidden space-y-5",
        className
      )}
    >
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E7E5DF]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <AlertOctagon className="w-5 h-5 text-[#B91C1C]" />
            <h3 className="text-base font-bold text-[#1C1917] tracking-tight">
              Delay &amp; Financial Risk Simulator
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] font-semibold">
              Live Calculator
            </span>
          </div>
          <p className="text-xs text-[#57534E]">
            See how possession delays and forfeiture clauses impact your money compared to RERA protection rules
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-baseline gap-2 bg-[#FEF2F2] border border-[#FECACA] px-4 py-2 rounded-xl shadow-sm">
            <span className="text-xs text-[#B91C1C] font-semibold uppercase tracking-wide">
              Money at Risk:
            </span>
            <span className="text-xl font-bold font-mono text-[#B91C1C]">
              {isSimulatorExpanded
                ? formatINR(liveTotalAtRisk)
                : fin.totalFinancialAtRiskFormatted || formatINR(liveTotalAtRisk)}
            </span>
          </div>

          <button
            onClick={() => setIsSimulatorExpanded(!isSimulatorExpanded)}
            className="p-2 rounded-xl bg-[#F4F2EC] border border-[#E7E5DF] text-[#57534E] hover:text-[#1C1917] transition-colors"
            title="Toggle Simulator Sliders"
            type="button"
          >
            <Sliders className="w-4 h-4 text-[#14532D]" />
          </button>
        </div>
      </div>

      {/* Interactive Sliders */}
      {isSimulatorExpanded && (
        <div className="p-4 sm:p-5 rounded-xl bg-[#F9F8F5] border border-[#E7E5DF] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#E7E5DF] text-xs">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#14532D]" />
              <span className="font-semibold text-[#1C1917]">
                Adjust Delay &amp; Property Price
              </span>
            </div>

            <button
              onClick={handleResetSimulator}
              className="text-[11px] text-[#57534E] hover:text-[#1C1917] flex items-center gap-1 font-mono self-start sm:self-auto"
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
                <span className="text-[#57534E] font-medium">Possession Delay:</span>
                <span className="font-mono font-bold text-[#B45309] text-sm bg-[#FFFBEB] px-2 py-0.5 rounded border border-[#FDE68A]">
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
                className="w-full accent-[#B45309] h-2 bg-[#E7E5DF] rounded-lg cursor-pointer"
              />
              <div className="flex items-center justify-between text-[10px] text-[#78716C] font-mono">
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
                        ? "bg-[#FFFBEB] border-[#FDE68A] text-[#B45309] font-bold"
                        : "bg-white border-[#E7E5DF] text-[#57534E] hover:text-[#1C1917]"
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
                <span className="text-[#57534E] font-medium">Property Price:</span>
                <span className="font-mono font-bold text-[#14532D] text-sm bg-[#F0FDF4] px-2 py-0.5 rounded border border-[#BBF7D0]">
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
                className="w-full accent-[#14532D] h-2 bg-[#E7E5DF] rounded-lg cursor-pointer"
              />
              <div className="flex items-center justify-between text-[10px] text-[#78716C] font-mono">
                <span>₹50 Lakhs</span>
                <span className="text-[#14532D] font-semibold">{actualMarkerLabel}</span>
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
                        ? "bg-[#F0FDF4] border-[#BBF7D0] text-[#14532D] font-bold"
                        : "bg-white border-[#E7E5DF] text-[#57534E] hover:text-[#1C1917]"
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
          <div className="p-4 rounded-xl bg-white border border-[#E7E5DF] space-y-3 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#1C1917] flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-[#14532D]" />
                <span>Contract Payout vs. RERA Entitlement ({delayMonths} Months Delay)</span>
              </span>
              <span className="text-[11px] font-mono text-[#57534E]">
                {areaMetricLabel} • RERA Rate: 10.75% p.a.
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-[#B91C1C] flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#B91C1C]" />
                    <span>
                      Builder Contract Payout (@ ₹5/sq.ft/mo on {effectiveAreaSqFt.toLocaleString("en-IN")} sq.ft):
                    </span>
                  </span>
                  <span className="font-bold text-[#B91C1C]">
                    {formatINR(totalContractCompensation)} ({reraRatio.toFixed(1)}% of RERA norm)
                  </span>
                </div>
                <div className="w-full bg-[#F4F2EC] rounded-full h-3 overflow-hidden border border-[#E7E5DF]/70">
                  <div
                    className="bg-[#B91C1C] h-3 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(3, reraRatio))}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-[#15803D] flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#14532D]" />
                    <span>RERA Standard Compensation (SBI MCLR + 2%):</span>
                  </span>
                  <span className="font-bold text-[#15803D]">
                    {formatINR(totalRERAStatutoryPayout)} (100% Fair Share)
                  </span>
                </div>
                <div className="w-full bg-[#F4F2EC] rounded-full h-3 overflow-hidden border border-[#E7E5DF]/70">
                  <div className="bg-[#14532D] h-3 rounded-full w-full transition-all duration-300" />
                </div>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="text-[#B91C1C] font-bold uppercase tracking-wider text-[11px] block">
                  Money You Lose in Delay Compensation:
                </span>
                <p className="text-[#57534E] text-[11px]">
                  Under the contract wording, you miss out on{" "}
                  <strong className="text-[#B91C1C] font-mono">{formatINR(asymmetryGap)}</strong> over {delayMonths} months of delay.
                </p>
              </div>

              <div className="bg-white border border-[#FECACA] px-3.5 py-1.5 rounded-lg text-right shrink-0 shadow-sm">
                <span className="font-mono font-bold text-base text-[#B91C1C] block">
                  -{formatINR(asymmetryGap)}
                </span>
                <span className="text-[10px] font-mono text-[#B91C1C]">
                  (-{formatINR(monthlyAsymmetryGap)} / month shortfall)
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-3.5 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF]">
          <span className="text-xs text-[#57534E] block mb-1">Property Price</span>
          <span className="text-lg font-bold font-mono text-[#1C1917] block">
            {formatINR(consideration)}
          </span>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#57534E]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
            <span>Total Agreed Price</span>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#FEF2F2]/75 border border-[#FECACA]">
          <span className="text-xs text-[#B91C1C] font-medium block mb-1">Forfeiture Risk (20%)</span>
          <span className="text-lg font-bold font-mono text-[#B91C1C] block">
            {isSimulatorExpanded
              ? formatINR(earnestForfeitContract)
              : fin.earnestMoneyForfeitRiskFormatted || formatINR(earnestForfeitContract)}
          </span>
          <div className="mt-2 text-[11px] text-[#B91C1C] font-mono">
            +{formatINR(excessEarnestRisk)} above 10% RERA cap
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A]">
          <span className="text-xs text-[#B45309] font-medium block mb-1">Penalty Imbalance</span>
          <div className="flex items-baseline gap-1.5 text-base font-bold font-mono text-[#1C1917]">
            <span>{fin.delayInterestRateBuyer ?? 18}%</span>
            <span className="text-xs font-normal text-[#57534E]">buyer vs</span>
            <span>{fin.delayCompensationRateDeveloper ?? 2.4}%</span>
            <span className="text-xs font-normal text-[#57534E]">builder</span>
          </div>
          <div className="mt-2 text-[11px] text-[#B45309] font-mono">
            {formatINR(monthlyAsymmetryGap)} / mo gap
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF]">
          <span className="text-xs text-[#57534E] block mb-1">Carpet Area Loss</span>
          <span className="text-lg font-bold font-mono text-[#1C1917] block">
            {formatINR(areaDeficitCost)}
          </span>
          <div className="mt-2 text-[11px] text-[#57534E]">
            {computedAreaDeficitSqFt > 0
              ? `${computedAreaDeficitSqFt} sq.ft deficit detected`
              : areaDeficitCost > 0
              ? "Area shortfall detected"
              : "No area shortfall detected"}
          </div>
        </div>
      </div>

      {/* Bottom Legal Benchmark Footer */}
      <div className="pt-3 border-t border-[#E7E5DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#57534E]">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-[#14532D] shrink-0" />
          <span>
            RERA Section 13 caps booking forfeiture at 10%, and Section 18 requires equal delay interest (SBI MCLR + 2%).
          </span>
        </div>
        {onExploreExposure && (
          <button
            onClick={onExploreExposure}
            className="text-[#14532D] hover:text-[#0F3F22] font-semibold inline-flex items-center gap-1 transition-colors self-start sm:self-auto"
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
