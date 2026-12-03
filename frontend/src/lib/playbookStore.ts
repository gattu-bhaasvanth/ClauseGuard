"use client";

import { useState, useEffect, useCallback } from "react";

export interface PlaybookRule {
  id: string;
  title: string;
  description: string;
  statutoryRef: string;
  category: "FORFEITURE" | "INTEREST" | "AREA" | "ESCROW" | "LAYOUT";
  severityPenalty: number;
  enabled: boolean;
  violatingClauseIds: string[];
}

export const DEFAULT_PLAYBOOK_RULES: PlaybookRule[] = [
  {
    id: "rule-earnest-cap",
    title: "Cap Earnest Money Forfeiture at <= 10%",
    description: "Strictly enforces Supreme Court and statutory RERA ceilings; contract clauses penalizing 20% forfeiture are flagged as unlawful.",
    statutoryRef: "RERA Section 13 & SC Kailash Nath v. DDA",
    category: "FORFEITURE",
    severityPenalty: 10,
    enabled: true,
    violatingClauseIds: ["cls-04"],
  },
  {
    id: "rule-interest-parity",
    title: "Require Mutual Interest Rate Parity",
    description: "Mandates reciprocal interest: Developer possession delay penalty must equal the buyer late installment interest rate (SBI MCLR + 2%).",
    statutoryRef: "RERA Section 18(1), 19(6) & Rule 15",
    category: "INTEREST",
    severityPenalty: 12,
    enabled: true,
    violatingClauseIds: ["cls-01", "cls-02"],
  },
  {
    id: "rule-carpet-pricing",
    title: "Zero Super-Built-Up Area Pricing Allowed",
    description: "Prohibits charging for ambiguous super built-up space; transactions must be priced exclusively on certified RERA Carpet Area.",
    statutoryRef: "RERA Section 2(k) & Section 3",
    category: "AREA",
    severityPenalty: 8,
    enabled: true,
    violatingClauseIds: ["cls-03"],
  },
  {
    id: "rule-escrow-compliance",
    title: "Mandatory 70% Escrow Account Verification",
    description: "Enforces promoter covenant to deposit 70% of all realisations into a scheduled project escrow account with quarterly CA audit disclosure.",
    statutoryRef: "RERA Section 4(2)(l)(D)",
    category: "ESCROW",
    severityPenalty: 6,
    enabled: true,
    violatingClauseIds: ["cls-06"],
  },
  {
    id: "rule-layout-consent",
    title: "Strict 2/3 Consent for Architectural Alteration",
    description: "Invalidates unilateral promoter rights to alter carpet area or building plans (e.g. ±3% variation) without prior 2/3 allottee written consent.",
    statutoryRef: "RERA Section 14(2)",
    category: "LAYOUT",
    severityPenalty: 8,
    enabled: true,
    violatingClauseIds: ["cls-03"],
  },
];

const STORAGE_KEY = "cg_rera_playbook_rules_v2";

export function getStoredPlaybookRules(): PlaybookRule[] {
  if (typeof window === "undefined") return DEFAULT_PLAYBOOK_RULES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PLAYBOOK_RULES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (e) {
    console.error("Failed to read playbook rules from localStorage", e);
  }
  return DEFAULT_PLAYBOOK_RULES;
}

export function saveStoredPlaybookRules(rules: PlaybookRule[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));
    window.dispatchEvent(new CustomEvent("cg-playbook-updated", { detail: rules }));
  } catch (e) {
    console.error("Failed to save playbook rules to localStorage", e);
  }
}

export function calculateAdjustedHealthScore(
  baseScore: number = 74,
  rules: PlaybookRule[],
  remediatedClauseIds: string[] = []
): {
  score: number;
  delta: number;
  activeViolationsCount: number;
  totalStrictnessPenalty: number;
} {
  let penalty = 0;
  let activeViolationsCount = 0;

  rules.forEach((rule) => {
    if (rule.enabled) {
      // Check if all violating clauses for this rule have been remediated
      const hasUnremediatedViolation = rule.violatingClauseIds.some(
        (id) => !remediatedClauseIds.includes(id)
      );

      if (hasUnremediatedViolation) {
        penalty += rule.severityPenalty;
        activeViolationsCount += 1;
      }
    }
  });

  // Base score calculation:
  // Base raw score (e.g. 74) adjusted by active strictness penalties
  // If all rules active & un-remediated: penalty is ~44 -> adjusted score = 58
  // If remediated: recovery bonus added
  const remediationBonus = remediatedClauseIds.length * 6;
  const rawAdjusted = baseScore - penalty + remediationBonus;
  const clampedScore = Math.max(25, Math.min(98, Math.round(rawAdjusted)));
  const delta = clampedScore - baseScore;

  return {
    score: clampedScore,
    delta,
    activeViolationsCount,
    totalStrictnessPenalty: penalty,
  };
}

export function usePlaybook(baseScore: number = 74, remediatedIds: string[] = []) {
  const [rules, setRules] = useState<PlaybookRule[]>(DEFAULT_PLAYBOOK_RULES);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    setRules(getStoredPlaybookRules());
    setIsInitialized(true);

    const handleUpdate = (e: CustomEvent<PlaybookRule[]>) => {
      if (e.detail && Array.isArray(e.detail)) {
        setRules(e.detail);
      }
    };

    window.addEventListener("cg-playbook-updated" as any, handleUpdate);
    return () => {
      window.removeEventListener("cg-playbook-updated" as any, handleUpdate);
    };
  }, []);

  const toggleRule = useCallback((ruleId: string) => {
    setRules((prev) => {
      const updated = prev.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      );
      saveStoredPlaybookRules(updated);
      return updated;
    });
  }, []);

  const resetRules = useCallback(() => {
    setRules(DEFAULT_PLAYBOOK_RULES);
    saveStoredPlaybookRules(DEFAULT_PLAYBOOK_RULES);
  }, []);

  const setAllRules = useCallback((enabled: boolean) => {
    setRules((prev) => {
      const updated = prev.map((r) => ({ ...r, enabled }));
      saveStoredPlaybookRules(updated);
      return updated;
    });
  }, []);

  const { score, delta, activeViolationsCount } = calculateAdjustedHealthScore(
    baseScore,
    rules,
    remediatedIds
  );

  return {
    rules,
    toggleRule,
    resetRules,
    setAllRules,
    score,
    delta,
    activeViolationsCount,
    isInitialized,
  };
}

export function formatINR(amount: number): string {
  if (amount >= 10000000) {
    const cr = amount / 10000000;
    return `₹${cr.toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    const lk = amount / 100000;
    return `₹${lk.toFixed(2)} L`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}
