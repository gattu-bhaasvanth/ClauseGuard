"use client";

import React from "react";
import {
  Scale,
  AlertTriangle,
  RotateCcw,
  Info,
  Check,
} from "lucide-react";
import { usePlaybook } from "@/lib/playbookStore";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface PlaybookRulesChecklistProps {
  baseScore?: number;
  remediatedClauseIds?: string[];
  className?: string;
  onRuleToggled?: (ruleId: string, enabled: boolean) => void;
  compact?: boolean;
}

export function PlaybookRulesChecklist({
  baseScore = 74,
  remediatedClauseIds = [],
  className,
  onRuleToggled,
}: PlaybookRulesChecklistProps) {
  const {
    rules,
    toggleRule,
    resetRules,
    setAllRules,
    score,
    delta,
    activeViolationsCount,
  } = usePlaybook(baseScore, remediatedClauseIds);

  const allActive = rules.every((r) => r.enabled);

  return (
    <div
      className={cn(
        "rounded-2xl bg-white border border-[#E7E5DF] p-5 sm:p-6 space-y-5 shadow-paper relative overflow-hidden",
        className
      )}
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E7E5DF]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-[#14532D]">
              <Scale className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-[#1C1917] tracking-tight">
              Statutory RERA &amp; Buyer Protection Playbook
            </h3>
          </div>
          <p className="text-xs text-[#57534E] leading-relaxed">
            Customize statutory audit rules. Toggling rules re-evaluates the transaction health score and flags contract non-compliance.
          </p>
        </div>

        {/* Global Bulk Toggles */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setAllRules(!allActive)}
            className="h-7 text-xs whitespace-nowrap"
          >
            {allActive ? "Relax All Rules" : "Enable Strict Mode"}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetRules}
            className="h-7 px-2 text-xs"
            title="Reset to Default RERA Benchmark"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Dynamic Health Score Impact Callout Strip */}
      <div className="p-3.5 rounded-xl bg-[#F9F8F5] border border-[#E7E5DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-baseline gap-1.5 font-mono">
            <span className="text-xs text-[#57534E] uppercase font-sans font-semibold">
              Playbook Health Score:
            </span>
            <span
              className={cn(
                "text-xl font-bold font-mono transition-colors",
                score >= 75
                  ? "text-[#15803D]"
                  : score >= 50
                  ? "text-[#B45309]"
                  : "text-[#B91C1C]"
              )}
            >
              {score}/100
            </span>
          </div>

          {delta !== 0 && (
            <span
              className={cn(
                "px-2 py-0.5 rounded text-[11px] font-mono font-medium border",
                delta > 0
                  ? "bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]"
                  : "bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]"
              )}
            >
              {delta > 0 ? `+${delta}` : delta} pts from base
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-[#57534E]">
          <AlertTriangle className="w-3.5 h-3.5 text-[#B45309] flex-shrink-0" />
          <span>
            {activeViolationsCount > 0
              ? `${activeViolationsCount} Active Rule Violation${activeViolationsCount > 1 ? "s" : ""} in Current Agreement`
              : "All Active Playbook Rules Satisfied / Remediated"}
          </span>
        </div>
      </div>

      {/* Interactive Rules Checklist */}
      <div className="space-y-3">
        {rules.map((rule) => {
          const hasUnremediatedBreach =
            rule.enabled &&
            rule.violatingClauseIds.some((id) => !remediatedClauseIds.includes(id));

          return (
            <div
              key={rule.id}
              onClick={() => {
                toggleRule(rule.id);
                if (onRuleToggled) onRuleToggled(rule.id, !rule.enabled);
              }}
              className={cn(
                "p-4 rounded-xl border text-xs cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 select-none",
                rule.enabled
                  ? hasUnremediatedBreach
                    ? "bg-[#FEF2F2]/60 border-[#FECACA] hover:border-[#FCA5A5] shadow-sm"
                    : "bg-[#F0FDF4]/55 border-[#BBF7D0] hover:border-[#14532D]/40 shadow-sm"
                  : "bg-[#F9F8F5] border-[#E7E5DF] opacity-75 hover:opacity-100"
              )}
            >
              <div className="flex items-start gap-3">
                {/* Custom Checkbox Toggle */}
                <div
                  className={cn(
                    "w-5 h-5 rounded-md border mt-0.5 flex items-center justify-center transition-all flex-shrink-0",
                    rule.enabled
                      ? "bg-[#14532D] border-[#14532D] text-white shadow-sm"
                      : "border-[#D6D3CB] bg-white"
                  )}
                >
                  {rule.enabled && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-semibold text-[#1C1917] text-xs sm:text-sm">
                      {rule.title}
                    </h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-[#E7E5DF] text-[#14532D] font-medium">
                      {rule.statutoryRef}
                    </span>
                    {rule.enabled && hasUnremediatedBreach && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] font-semibold">
                        Breach Detected
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#57534E] leading-relaxed max-w-2xl">
                    {rule.description}
                  </p>
                </div>
              </div>

              {/* Status / Penalty Tag */}
              <div className="flex items-center sm:flex-col sm:items-end justify-between gap-1 flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E7E5DF] text-right">
                <span
                  className={cn(
                    "text-[10px] font-mono font-semibold px-2 py-0.5 rounded",
                    rule.enabled
                      ? hasUnremediatedBreach
                        ? "bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]"
                        : "bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]"
                      : "bg-[#F4F2EC] text-[#78716C]"
                  )}
                >
                  {rule.enabled
                    ? hasUnremediatedBreach
                      ? `-${rule.severityPenalty} pts penalty`
                      : "✓ Compliant"
                    : "Rule Disabled"}
                </span>
                <span className="text-[10px] text-[#78716C] font-mono">
                  {rule.violatingClauseIds.length} Targeted Clause
                  {rule.violatingClauseIds.length > 1 ? "s" : ""}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Guidance Footer */}
      <div className="pt-2 flex items-center justify-between text-[11px] text-[#57534E] border-t border-[#E7E5DF]">
        <span className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-[#14532D]" />
          <span>Rules apply dynamically to all transaction bundles and export briefs</span>
        </span>
        <span className="font-mono text-[#78716C]">ClauseGuard Playbook Engine v2.0</span>
      </div>
    </div>
  );
}
