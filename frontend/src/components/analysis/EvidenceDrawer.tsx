"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  ShieldAlert,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Copy,
  Check,
  Scale,
  Shield,
  ShieldCheck,
  ArrowRight,
  GitCompare,
  FileCheck2,
} from "lucide-react";
import { ClauseItem } from "@/types/transaction";
import { Card } from "@/components/ui/Card";
import { SeverityBadge } from "@/components/shared/SeverityBadge";
import { ModelConfidenceBadge } from "@/components/intelligence/ModelConfidenceBadge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
  getRedlineForClause,
  RedlinePosture,
  RedlineOption,
} from "./redlineData";

interface EvidenceDrawerProps {
  clause: ClauseItem;
  documentName?: string;
  className?: string;
  onInspectAI?: () => void;
  onAcceptRedline?: (
    clauseId: string,
    posture: RedlinePosture,
    counterDraft: string
  ) => void;
}

export function EvidenceDrawer({
  clause,
  documentName = "Builder-Buyer Agreement",
  className,
  onInspectAI,
  onAcceptRedline,
}: EvidenceDrawerProps) {
  const [selectedPosture, setSelectedPosture] =
    useState<RedlinePosture>("Strict RERA Statutory");
  const [isAccepted, setIsAccepted] = useState(Boolean(clause.isRemediated));
  const [copied, setCopied] = useState(false);

  // Sync state when active clause changes
  useEffect(() => {
    setIsAccepted(Boolean(clause.isRemediated));
    if (clause.remediationPosture) {
      setSelectedPosture(clause.remediationPosture as RedlinePosture);
    }
  }, [clause.id, clause.isRemediated, clause.remediationPosture]);

  const redlineData = getRedlineForClause(clause);
  const currentOption: RedlineOption =
    redlineData.options[selectedPosture] ||
    redlineData.options["Strict RERA Statutory"];

  const handleCopy = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(currentOption.counterDraft);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    } catch (e) {
      console.error("Clipboard copy failed", e);
    }
  };

  const handleAccept = () => {
    setIsAccepted(true);
    if (onAcceptRedline) {
      onAcceptRedline(clause.id, selectedPosture, currentOption.counterDraft);
    }
  };

  return (
    <Card
      className={cn(
        "p-5 border-surface-border bg-surface flex flex-col justify-between space-y-5 overflow-y-auto max-h-[850px] custom-scrollbar",
        className
      )}
    >
      <div className="space-y-4">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <SeverityBadge
              type={
                isAccepted || clause.isRemediated
                  ? "VERIFIED"
                  : clause.status === "RISK"
                  ? clause.severity || "HIGH"
                  : clause.status === "INCONSISTENCY"
                  ? "POTENTIAL_INCONSISTENCY"
                  : clause.status === "REVIEW_REQUIRED"
                  ? "REVIEW_REQUIRED"
                  : "VERIFIED"
              }
              label={
                isAccepted || clause.isRemediated ? "Remediated" : undefined
              }
            />
            <span className="text-xs font-semibold text-zinc-100">
              Evidence & Redline Studio
            </span>
          </div>

          <div className="flex items-center gap-2">
            {clause.confidence !== undefined ? (
              <ModelConfidenceBadge
                confidence={clause.confidence}
                source={clause.classificationSource}
                onClick={onInspectAI}
              />
            ) : (
              <span className="text-[10px] text-zinc-500 font-mono">
                Lineage Anchor
              </span>
            )}
          </div>
        </div>

        {/* Structured Evidence Citation Details */}
        <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-lg bg-surface-subtle/70 border border-surface-border/60 text-xs">
          <div>
            <span className="text-[10px] text-zinc-500 uppercase font-semibold tracking-wider block">
              Document
            </span>
            <span className="font-medium text-zinc-200 truncate block text-[11px]" title={documentName}>
              {documentName}
            </span>
          </div>

          <div>
            <span className="text-[10px] text-zinc-500 uppercase font-semibold tracking-wider block">
              Page No.
            </span>
            <span className="font-mono font-medium text-zinc-200 text-[11px]">
              Page {clause.pageNumber}
            </span>
          </div>

          <div>
            <span className="text-[10px] text-zinc-500 uppercase font-semibold tracking-wider block">
              Clause
            </span>
            <span className="font-mono font-semibold text-emerald-400 text-[11px]">
              {clause.clauseNumber}
            </span>
          </div>
        </div>

        {/* Raw Document Evidence Quote */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold block">
              Exact Raw Document Evidence
            </span>
            <span className="text-[10px] font-mono text-zinc-500">
              Verified OCR Excerpt
            </span>
          </div>
          <div className="p-3.5 rounded-lg bg-surface-subtle border border-surface-border text-xs text-zinc-200 font-serif leading-relaxed italic border-l-2 border-l-rose-500/80">
            &ldquo;{clause.fullExcerpt}&rdquo;
          </div>
        </div>

        {/* Finding Summary & Risk Impact */}
        <div className="space-y-1 text-xs">
          <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold block">
            Analysis & Potential Impact
          </span>
          <p className="text-zinc-300 leading-relaxed text-[11px]">
            {clause.analysisSummary}
          </p>
          {clause.riskDetails && (
            <div className="p-2 rounded bg-amber-500/10 border border-amber-500/20 text-amber-300 text-[11px] leading-relaxed flex items-start gap-1.5 mt-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Caveat:</strong> {clause.riskDetails}
              </span>
            </div>
          )}
        </div>

        {/* INTERACTIVE AI REDLINE & RERA COUNTER-DRAFT SECTION */}
        <div className="pt-2 border-t border-surface-border/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold text-white tracking-tight">
                AI Redline & RERA Counter-Draft
              </h4>
            </div>
            {isAccepted && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 flex items-center gap-1">
                <Check className="w-3 h-3 text-emerald-400" />
                <span>In Requisition Addendum</span>
              </span>
            )}
          </div>

          {/* 3 Selectable Negotiation Postures */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-zinc-900 border border-zinc-800">
            {(
              [
                { id: "Strict RERA Statutory", label: "Strict RERA", icon: Shield },
                { id: "Balanced Compromise", label: "Balanced", icon: Scale },
                { id: "Buyer-Protective", label: "Pro-Buyer", icon: ShieldCheck },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = selectedPosture === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedPosture(tab.id as RedlinePosture)}
                  className={cn(
                    "py-1.5 px-2 rounded-md text-[11px] font-medium transition-all flex items-center justify-center gap-1.5 truncate",
                    isActive
                      ? "bg-zinc-800 text-white shadow-sm border border-emerald-500/50 text-emerald-300 font-semibold"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
                  )}
                  type="button"
                >
                  <Icon className={cn("w-3 h-3 flex-shrink-0", isActive ? "text-emerald-400" : "text-zinc-500")} />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Posture Description Badge */}
          <div className="text-[11px] text-zinc-300 bg-surface-subtle/80 border border-surface-border rounded-lg p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-emerald-400">
                {currentOption.title}
              </span>
              <span className="text-[10px] text-zinc-500 font-mono">
                {selectedPosture}
              </span>
            </div>
            <p className="text-[10px] text-zinc-400 leading-normal">
              ⚖️ <strong>Statutory Grounding:</strong> {currentOption.statutoryGrounding}
            </p>
          </div>

          {/* Git-Style Inline Diff Canvas */}
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/90 overflow-hidden text-xs">
            {/* Diff Header */}
            <div className="bg-zinc-900/90 px-3 py-1.5 border-b border-zinc-800 flex items-center justify-between text-[10px] font-mono text-zinc-400">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-rose-400">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  <span>- Original Developer Clause</span>
                </span>
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span>+ Statutory RERA Redline</span>
                </span>
              </div>
              <span>{clause.clauseNumber}</span>
            </div>

            {/* Diff Body */}
            <div className="p-3 space-y-2 text-[11px] leading-relaxed">
              {/* Original Redline (Deleted) */}
              <div className="p-2.5 rounded bg-rose-950/25 border border-rose-900/40 text-rose-200/90 font-serif">
                <div className="flex items-center gap-1.5 mb-1 text-[10px] font-sans font-semibold text-rose-400 uppercase tracking-wider">
                  <span className="px-1.5 py-0.2 rounded bg-rose-900/60 font-mono text-[9px]">- DELETION</span>
                  <span>Risky Developer Wording</span>
                </div>
                <p className="line-through decoration-rose-500/70 opacity-90 pl-1">
                  &ldquo;{currentOption.diffOriginal}&rdquo;
                </p>
              </div>

              {/* Proposed Replacement (Added) */}
              <div className="p-2.5 rounded bg-emerald-950/30 border border-emerald-900/50 text-emerald-100 font-serif">
                <div className="flex items-center gap-1.5 mb-1 text-[10px] font-sans font-semibold text-emerald-400 uppercase tracking-wider">
                  <span className="px-1.5 py-0.2 rounded bg-emerald-900/60 font-mono text-[9px]">+ REPLACEMENT</span>
                  <span>Statutory Counter-Draft</span>
                </div>
                <p className="font-medium text-emerald-200 pl-1">
                  &ldquo;{currentOption.counterDraft}&rdquo;
                </p>
              </div>
            </div>

            {/* Key Adjustments Bullet Points */}
            <div className="px-3 pb-3 pt-1">
              <span className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider block mb-1">
                Remediation Protections Added:
              </span>
              <ul className="space-y-1 text-[10px] text-zinc-300">
                {currentOption.keyChanges.map((change, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span>{change}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action Buttons: 1-Click Accept Redline & Copy Counter-Draft */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <Button
              type="button"
              variant={isAccepted ? "secondary" : "primary"}
              size="sm"
              onClick={handleAccept}
              className={cn(
                "w-full text-xs gap-1.5 justify-center",
                isAccepted
                  ? "border-emerald-500/50 bg-emerald-950/30 text-emerald-300 hover:bg-emerald-900/40"
                  : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30"
              )}
            >
              {isAccepted ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Redline Accepted (Remediated)</span>
                </>
              ) : (
                <>
                  <FileCheck2 className="w-3.5 h-3.5 text-emerald-200" />
                  <span>Accept Redline into Addendum</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleCopy}
              className="w-full text-xs gap-1.5 justify-center border-zinc-700 bg-zinc-800/80 text-zinc-200 hover:bg-zinc-700 hover:text-white"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-medium">Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Copy Counter-Draft</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Existing AI Model Inspector Trigger Button (Keeps test assertions intact) */}
        {onInspectAI && (
          <div className="pt-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onInspectAI}
              className="w-full text-xs gap-1.5 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10 justify-center"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Inspect AI Classification & Alternatives</span>
            </Button>
          </div>
        )}
      </div>

      {/* Verified Status Banner */}
      <div className="p-3 rounded-lg bg-zinc-900/90 border border-zinc-800 text-[11px] text-zinc-400 flex items-start gap-2 flex-shrink-0">
        <AlertCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
        <div>
          <span className="text-zinc-200 font-medium block">
            ClauseGuard Statutory Redline Studio
          </span>
          <p className="text-[10px] text-zinc-500 leading-tight">
            Counter-drafts adhere strictly to Haryana RERA Model Agreement provisions and Supreme Court precedent for one-sided contract balancing.
          </p>
        </div>
      </div>
    </Card>
  );
}
