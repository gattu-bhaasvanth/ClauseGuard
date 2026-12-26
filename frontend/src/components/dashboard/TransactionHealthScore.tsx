"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck, AlertTriangle, HelpCircle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface TransactionHealthScoreProps {
  score: number;
  totalClauses?: number;
  verifiedCount?: number;
  reviewCount?: number;
  criticalCount?: number;
  className?: string;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}

/**
 * TransactionHealthScore
 * Tactile 3D recessed SVG gauge dial with subtle bevel rim, inner shadow,
 * spring-animated circular arc, and Warm Legal Paper color ramp:
 * #14532D (forest green) -> #B45309 (amber warning) -> #B91C1C (crimson critical).
 */
export function TransactionHealthScore({
  score,
  totalClauses = 24,
  verifiedCount = 18,
  reviewCount = 4,
  criticalCount = 2,
  className,
  size = "md",
  showLabel = true,
}: TransactionHealthScoreProps) {
  const shouldReduceMotion = useReducedMotion();
  const clampedScore = Math.max(0, Math.min(100, Number(score) || 0));

  const getScoreStroke = (val: number) => {
    if (val >= 75) return "#14532D"; // Deep forest green
    if (val >= 50) return "#B45309"; // Amber warning
    return "#B91C1C"; // Critical crimson
  };

  const getScoreTextClass = (val: number) => {
    if (val >= 75) return "text-[#14532D]";
    if (val >= 50) return "text-[#B45309]";
    return "text-[#B91C1C]";
  };

  const getScoreRating = (val: number) => {
    if (val >= 80) return "Balanced Risk Profile";
    if (val >= 55) return "Elevated Inconsistencies";
    return "High Risk Burden";
  };

  const strokeColor = getScoreStroke(clampedScore);
  const safeTotal = Math.max(1, totalClauses);

  // Compact Mini Sculpted Dial (for KPI cards)
  if (size === "sm") {
    const r = 21;
    const circumference = 2 * Math.PI * r;
    const dashOffset = circumference - (clampedScore / 100) * circumference;

    return (
      <div className={cn("flex flex-col items-center justify-center shrink-0", className)}>
        <div
          className="relative w-14 h-14 rounded-full bg-[#F4F2EC] border border-[#E7E5DF] flex items-center justify-center"
          style={{
            boxShadow:
              "inset 0 2px 5px rgba(28, 25, 23, 0.12), inset 0 -1px 2px rgba(255, 255, 255, 0.8), 0 1px 2px rgba(28, 25, 23, 0.06)",
          }}
        >
          <svg viewBox="0 0 56 56" className="w-14 h-14 -rotate-90">
            <circle
              cx="28"
              cy="28"
              r={r}
              fill="none"
              stroke="#E7E5DF"
              strokeWidth="4.5"
            />
            <motion.circle
              cx="28"
              cy="28"
              r={r}
              fill="none"
              stroke={strokeColor}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: shouldReduceMotion ? dashOffset : circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={cn(
                "text-xs font-bold font-mono tracking-tight leading-none",
                getScoreTextClass(clampedScore)
              )}
            >
              {clampedScore}
            </span>
            {showLabel && (
              <span className="text-[8px] text-[#78716C] uppercase font-mono leading-none mt-0.5">
                /100
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Full Sculpted Recessed Gauge Dial (Dashboard Overview)
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clampedScore / 100) * circumference;

  return (
    <Card className={cn("p-5 flex flex-col justify-between", className)}>
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-[#57534E] uppercase tracking-wider block">
            Transaction Health Index
          </span>
          <span className="text-xs text-[#78716C]">
            Calculated across all uploaded bundle documents
          </span>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded bg-[#F4F2EC] border border-[#E7E5DF] text-[#57534E] font-mono">
          Informational
        </span>
      </div>

      <div className="my-5 flex flex-col sm:flex-row items-center gap-6">
        {/* Tactile 3D Recessed Dial */}
        <div className="flex flex-col items-center justify-center shrink-0">
          <div
            className="relative w-28 h-28 rounded-full bg-gradient-to-b from-[#ECE9E0] to-[#F9F8F5] p-1.5 border border-[#E7E5DF] flex items-center justify-center"
            style={{
              boxShadow:
                "0 4px 12px rgba(28, 25, 23, 0.08), inset 0 2px 4px rgba(255, 255, 255, 0.9)",
            }}
          >
            {/* Inner recessed socket */}
            <div
              className="w-full h-full rounded-full bg-white flex items-center justify-center relative"
              style={{
                boxShadow:
                  "inset 0 2px 6px rgba(28, 25, 23, 0.11), inset 0 -1px 2px rgba(28, 25, 23, 0.04)",
              }}
            >
              <svg viewBox="0 0 108 108" className="w-24 h-24 -rotate-90">
                <defs>
                  <linearGradient id="healthDialArc" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={strokeColor} stopOpacity="1" />
                    <stop offset="100%" stopColor={strokeColor} stopOpacity="0.78" />
                  </linearGradient>
                </defs>
                {/* Track */}
                <circle
                  cx="54"
                  cy="54"
                  r={radius}
                  fill="none"
                  stroke="#EDEAE2"
                  strokeWidth="8"
                />
                {/* Animated active arc */}
                <motion.circle
                  cx="54"
                  cy="54"
                  r={radius}
                  fill="none"
                  stroke="url(#healthDialArc)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: shouldReduceMotion ? dashOffset : circumference }}
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={{ type: "spring", stiffness: 105, damping: 18, mass: 0.9 }}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className={cn(
                    "text-2xl font-black tracking-tight font-mono leading-none",
                    getScoreTextClass(clampedScore)
                  )}
                >
                  {clampedScore}
                </span>
                <span className="text-[10px] text-[#78716C] uppercase tracking-wider font-semibold mt-0.5">
                  / 100
                </span>
              </div>
            </div>
          </div>

          {showLabel && (
            <span className="mt-2.5 text-xs font-semibold text-[#1C1917] text-center">
              {getScoreRating(clampedScore)}
            </span>
          )}
        </div>

        {/* Detailed clause breakdown */}
        <div className="flex-1 w-full space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#57534E] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Standard / Balanced Clauses</span>
            </span>
            <span className="font-mono text-[#1C1917] font-medium">
              {verifiedCount} ({Math.round((verifiedCount / safeTotal) * 100)}%)
            </span>
          </div>
          <div className="w-full bg-[#F4F2EC] rounded-full h-1.5 overflow-hidden border border-[#E7E5DF]/70">
            <div
              className="bg-[#15803D] h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (verifiedCount / safeTotal) * 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#57534E] flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-[#B45309]" />
              <span>Review Required / Discrepancy</span>
            </span>
            <span className="font-mono text-[#1C1917] font-medium">
              {reviewCount} ({Math.round((reviewCount / safeTotal) * 100)}%)
            </span>
          </div>
          <div className="w-full bg-[#F4F2EC] rounded-full h-1.5 overflow-hidden border border-[#E7E5DF]/70">
            <div
              className="bg-[#B45309] h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (reviewCount / safeTotal) * 100)}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#57534E] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#B91C1C]" />
              <span>Potential Risk Flags</span>
            </span>
            <span className="font-mono text-[#1C1917] font-medium">
              {criticalCount} ({Math.round((criticalCount / safeTotal) * 100)}%)
            </span>
          </div>
          <div className="w-full bg-[#F4F2EC] rounded-full h-1.5 overflow-hidden border border-[#E7E5DF]/70">
            <div
              className="bg-[#B91C1C] h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (criticalCount / safeTotal) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-[#E7E5DF] text-[11px] text-[#78716C] flex items-center justify-between">
        <span>Risk rating derived from clause density &amp; asymmetry</span>
        <span className="text-[#14532D] font-mono font-medium">v1.0 Analyzer</span>
      </div>
    </Card>
  );
}
