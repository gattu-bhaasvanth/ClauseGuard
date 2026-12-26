"use client";

import React from "react";
import { Sparkles, Shield, AlertCircle } from "lucide-react";

interface ModelConfidenceBadgeProps {
  confidence?: number;
  source?: string;
  onClick?: () => void;
  className?: string;
}

export function ModelConfidenceBadge({
  confidence = 1.0,
  source = "ML_TRANSFORMER",
  onClick,
  className = "",
}: ModelConfidenceBadgeProps) {
  const pct = Math.round(confidence * 100);
  const isML = source === "ML_TRANSFORMER";

  let badgeColor =
    "bg-[#F0FDF4] text-[#15803D] border-emerald-200 hover:bg-emerald-100/70";
  let Icon = Sparkles;
  let label = `${pct}% Confident`;

  if (confidence < 0.65) {
    badgeColor =
      "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] hover:bg-amber-100/70";
    Icon = AlertCircle;
    label = `${pct}% • Review Needed`;
  } else if (confidence < 0.85) {
    badgeColor =
      "bg-[#F4F2EC] text-[#1C1917] border-[#E7E5DF] hover:bg-[#EDEAE2]";
    Icon = Shield;
    label = `${pct}% Confident`;
  }

  return (
    <button
      type="button"
      data-testid="model-confidence-badge"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-medium transition-colors cursor-pointer select-none ${badgeColor} ${className}`}
      title={`Classification source: ${
        isML ? "Local ML Prototype Engine" : "Deterministic Heuristics"
      }. Click to inspect alternatives & evidence.`}
    >
      <Icon className="w-3 h-3 flex-shrink-0" />
      <span className="font-mono">{label}</span>
      <span className="text-[9px] uppercase px-1 rounded bg-white/80 border border-[#E7E5DF] font-semibold tracking-wider text-[#57534E]">
        {isML ? "ML" : "Rule"}
      </span>
    </button>
  );
}
