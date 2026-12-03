"use client";

import React, { useState } from "react";
import { AlertCircle, TrendingDown, Sliders, Scale, ArrowRight } from "lucide-react";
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

  // Real-time calculations
  const monthlyContractPayout = 1820 * 5; // 1,820 sq.ft @ Rs. 5/sq.ft = Rs. 9,100
  const totalContractPayout = monthlyContractPayout * delayMonths;

  const annualRERARate = 0.1075; // SBI MCLR + 2% = 10.75%
  const monthlyRERAPayout = (consideration * annualRERARate) / 12;
  const totalRERAPayout = Math.round(monthlyRERAPayout * delayMonths);

  const asymmetryGap = Math.max(0, totalRERAPayout - totalContractPayout);

  const reraRatio = totalRERAPayout > 0 ? (totalContractPayout / totalRERAPayout) * 100 : 0;

  return (
    <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 space-y-3.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-rose-400 uppercase tracking-wider">
          <TrendingDown className="w-4 h-4 text-rose-400" />
          <span>Quantified Financial Harm & Delay Gap</span>
        </div>
        <button
          onClick={() => setShowSimulator(!showSimulator)}
          className="text-[11px] font-mono text-rose-300 hover:text-white flex items-center gap-1 bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 rounded"
          type="button"
        >
          <Sliders className="w-3 h-3" />
          <span>{showSimulator ? "Hide Simulator" : "Interactive Simulator"}</span>
        </button>
      </div>

      <p className="text-sm font-semibold text-rose-200 leading-snug">
        {impactText}
      </p>

      {showSimulator && (
        <div className="pt-3 border-t border-rose-500/20 space-y-3 text-xs font-sans">
          {/* Sliders Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex justify-between text-[11px] text-zinc-300 mb-1">
                <span>Possession Delay:</span>
                <span className="font-mono font-bold text-amber-300">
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
                className="w-full accent-rose-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-zinc-500 font-mono mt-0.5">
                <span>0 mo</span>
                <span>12 mo</span>
                <span>24 mo</span>
                <span>36 mo</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-zinc-300 mb-1">
                <span>Property Consideration:</span>
                <span className="font-mono font-bold text-zinc-100">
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
                className="w-full accent-emerald-500 h-1.5 bg-zinc-800 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-zinc-500 font-mono mt-0.5">
                <span>₹50L</span>
                <span>₹1.42Cr</span>
                <span>₹3Cr</span>
                <span>₹5Cr</span>
              </div>
            </div>
          </div>

          {/* Real-time Dynamic Comparison Bars */}
          <div className="space-y-2 p-3 rounded-lg bg-zinc-950/70 border border-zinc-800">
            {/* Developer Skewed Payout */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">
                  Developer Pays (₹5/sq.ft/mo @ 1,820 sq.ft):
                </span>
                <span className="font-mono font-bold text-rose-300">
                  {formatINR(totalContractPayout)}
                </span>
              </div>
              <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-rose-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(4, reraRatio))}%` }}
                />
              </div>
            </div>

            {/* Statutory RERA Benchmark */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px]">
                <span className="text-zinc-400">
                  Statutory RERA Mandate (SBI MCLR + 2% = 10.75% p.a.):
                </span>
                <span className="font-mono font-bold text-emerald-400">
                  {formatINR(totalRERAPayout)}
                </span>
              </div>
              <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
                <div className="bg-emerald-500 h-2 rounded-full w-full transition-all duration-300" />
              </div>
            </div>

            {/* Asymmetry Gap Highlight */}
            <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between text-xs">
              <span className="text-rose-400 font-semibold flex items-center gap-1.5">
                <Scale className="w-3.5 h-3.5 text-rose-400" />
                <span>Net Financial Loss / Asymmetry Gap:</span>
              </span>
              <span className="font-mono font-bold text-sm text-rose-300 bg-rose-500/15 px-2 py-0.5 rounded border border-rose-500/30">
                {formatINR(asymmetryGap)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
