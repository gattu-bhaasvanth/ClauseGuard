"use client";

import React from "react";
import {
  Shield,
  Sliders,
  Scale,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Info,
  Check,
} from "lucide-react";
import { usePlaybook, PlaybookRule } from "@/lib/playbookStore";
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
  compact = false,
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
  const noneActive = rules.every((r) => !r.enabled);

  return (
    <div
      className={cn(
        "rounded-2xl bg-surface border border-surface-border p-5 sm:p-6 space-y-5 shadow-xl relative overflow-hidden",
        className
      )}
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <Scale className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Statutory RERA & Buyer Protection Playbook
            </h3>
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Customize statutory audit rules. Toggling rules re-evaluates the transaction health score and flags contract non-compliance.
          </p>
        </div>

        {/* Global Bulk Toggles */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setAllRules(!allActive)}
            className="h-7 text-xs text-zinc-300 hover:text-white border border-surface-border bg-surface-subtle"
          >
            {allActive ? "Relax All Rules" : "Enable Strict Mode"}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetRules}
            className="h-7 px-2 text-xs text-zinc-400 hover:text-white"
            title="Reset to Default RERA Benchmark"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Dynamic Health Score Impact Callout Strip */}
      <div className="p-3.5 rounded-xl bg-surface-subtle/90 border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-baseline gap-1.5 font-mono">
            <span className="text-xs text-zinc-400 uppercase font-sans">
              Playbook Health Score:
            </span>
            <span
              className={cn(
                "text-xl font-bold font-mono transition-colors",
                score >= 75
                  ? "text-emerald-400"
                  : score >= 50
                  ? "text-amber-400"
                  : "text-rose-400"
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
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                  : "bg-rose-500/10 border-rose-500/30 text-rose-300"
              )}
            >
              {delta > 0 ? `+${delta}` : delta} pts from base
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-[11px] text-zinc-400">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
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
                    ? "bg-rose-950/15 border-rose-900/50 hover:border-rose-700/60 shadow-sm"
                    : "bg-surface-subtle border-emerald-500/40 hover:border-emerald-500/70 shadow-sm"
                  : "bg-surface-subtle/50 border-surface-border opacity-70 hover:opacity-100"
              )}
            >
              <div className="flex items-start gap-3">
                {/* Custom Checkbox Toggle */}
                <div
                  className={cn(
                    "w-5 h-5 rounded-md border mt-0.5 flex items-center justify-center transition-all flex-shrink-0",
                    rule.enabled
                      ? "bg-emerald-600 border-emerald-500 text-white shadow-sm"
                      : "border-zinc-700 bg-zinc-900"
                  )}
                >
                  {rule.enabled && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-semibold text-zinc-100 text-xs sm:text-sm">
                      {rule.title}
                    </h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface border border-surface-border text-emerald-400">
                      {rule.statutoryRef}
                    </span>
                    {rule.enabled && hasUnremediatedBreach && (
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        Breach Detected
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed max-w-2xl">
                    {rule.description}
                  </p>
                </div>
              </div>

              {/* Status / Penalty Tag */}
              <div className="flex items-center sm:flex-col sm:items-end justify-between gap-1 flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-surface-border/50 text-right">
                <span
                  className={cn(
                    "text-[10px] font-mono font-semibold px-2 py-0.5 rounded",
                    rule.enabled
                      ? hasUnremediatedBreach
                        ? "bg-rose-500/15 text-rose-300"
                        : "bg-emerald-500/15 text-emerald-300"
                      : "bg-zinc-800 text-zinc-500"
                  )}
                >
                  {rule.enabled
                    ? hasUnremediatedBreach
                      ? `-${rule.severityPenalty} pts penalty`
                      : "✓ Compliant"
                    : "Rule Disabled"}
                </span>
                <span className="text-[10px] text-zinc-500 font-mono">
                  {rule.violatingClauseIds.length} Targeted Clause{rule.violatingClauseIds.length > 1 ? "s" : ""}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Guidance Footer */}
      <div className="pt-2 flex items-center justify-between text-[11px] text-zinc-400 border-t border-surface-border/80">
        <span className="flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-emerald-400" />
          <span>Rules apply dynamically to all transaction bundles and export briefs</span>
        </span>
        <span className="font-mono text-zinc-500">ClauseGuard Playbook Engine v2.0</span>
      </div>
    </div>
  );
}
