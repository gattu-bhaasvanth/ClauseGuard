"use client";

import React, { useState } from "react";
import { TrendingDown, Sliders, Scale } from "lucide-react";
import { formatINR } from "@/lib/playbookStore";

interface QuantifiedImpactCardProps {
  impactText: string;
  initialDelayMonths?: number;
  baseConsideration?: number;
}

export const QuantifiedImpactCard: React.FC<QuantifiedImpactCardProps> = ({
  impactText,
  initialDelayMonths = 12,
  baseConsideration = 14250000,
}) => {
  const [delayMonths, setDelayMonths] = useState<number>(initialDelayMonths);
  const [consideration, setConsideration] = useState<number>(baseConsideration);
  const [showSimulator, setShowSimulator] = useState<boolean>(true);

  const monthlyContractPayout = 1820 * 5;
  const totalContractPayout = monthlyContractPayout * delayMonths;

  const annualRERARate = 0.1075;
  const monthlyRERAPayout = (consideration * annualRERARate) / 12;
  const totalRERAPayout = Math.round(monthlyRERAPayout * delayMonths);

  const asymmetryGap = Math.max(0, totalRERAPayout - totalContractPayout);
  const reraRatio = totalRERAPayout > 0 ? (totalContractPayout / totalRERAPayout) * 100 : 0;

  return (
    <div className="p-4 rounded-xl bg-[#FEF2F2]/75 border border-[#FECACA] space-y-3.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#B91C1C] uppercase tracking-wider">
          <TrendingDown className="w-4 h-4 text-[#B91C1C]" />
          <span>Quantified Financial Harm &amp; Delay Gap</span>
        </div>
        <button
          onClick={() => setShowSimulator(!showSimulator)}
          className="text-[11px] font-mono text-[#B91C1C] hover:text-[#1C1917] flex items-center gap-1 bg-white border border-[#FECACA] px-2 py-0.5 rounded"
          type="button"
        >
          <Sliders className="w-3 h-3" />
          <span>{showSimulator ? "Hide Simulator" : "Interactive Simulator"}</span>
        </button>
      </div>

      <p className="text-sm font-semibold text-[#1C1917] leading-snug">
        {impactText}
      </p>

      {showSimulator && (
        <div className="pt-3 border-t border-[#FECACA] space-y-3 text-xs font-sans">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between text-[11px] text-[#57534E] mb-1">
                <span>Possession Delay:</span>
                <span className="font-mono font-bold text-[#B45309]">
                  {delayMonths} Months
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="36"
                step="1"
                value={delayMonths}
                onChange={(e) => setDelayMonths(Number(e.target.value))}
                className="w-full accent-[#B91C1C] h-1.5 bg-[#E7E5DF] rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-[#78716C] font-mono mt-0.5">
                <span>0 mo</span>
                <span>12 mo</span>
                <span>24 mo</span>
                <span>36 mo</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-[#57534E] mb-1">
                <span>Property Consideration:</span>
                <span className="font-mono font-bold text-[#1C1917]">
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
                className="w-full accent-[#14532D] h-1.5 bg-[#E7E5DF] rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-[#78716C] font-mono mt-0.5">
                <span>₹50L</span>
                <span>₹1.42Cr</span>
                <span>₹3Cr</span>
                <span>₹5Cr</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 p-3 rounded-lg bg-white border border-[#E7E5DF]">
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-[#57534E]">
                  Developer Pays (₹5/sq.ft/mo @ 1,820 sq.ft):
                </span>
                <span className="font-mono font-bold text-[#B91C1C]">
                  {formatINR(totalContractPayout)}
                </span>
              </div>
              <div className="w-full bg-[#F4F2EC] rounded-full h-2 overflow-hidden">
                <div
                  className="bg-[#B91C1C] h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(4, reraRatio))}%` }}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-[#57534E]">
                  Statutory RERA Mandate (SBI MCLR + 2% = 10.75% p.a.):
                </span>
                <span className="font-mono font-bold text-[#15803D]">
                  {formatINR(totalRERAPayout)}
                </span>
              </div>
              <div className="w-full bg-[#F4F2EC] rounded-full h-2 overflow-hidden">
                <div className="bg-[#14532D] h-2 rounded-full w-full transition-all duration-300" />
              </div>
            </div>

            <div className="pt-2 border-t border-[#E7E5DF] flex items-center justify-between text-xs">
              <span className="text-[#B91C1C] font-semibold flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-[#B91C1C]" />
                <span>Net Financial Loss / Asymmetry Gap:</span>
              </span>
              <span className="font-mono font-bold text-sm text-[#B91C1C] bg-[#FEF2F2] px-2 py-0.5 rounded border border-[#FECACA]">
                {formatINR(asymmetryGap)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
