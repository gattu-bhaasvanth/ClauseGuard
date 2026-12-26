"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Copy,
  Check,
  Scale,
  Shield,
  ShieldCheck,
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
        "p-5 border-[#E7E5DF] bg-white flex flex-col justify-between space-y-5 overflow-y-auto max-h-[850px] custom-scrollbar",
        className
      )}
    >
      <div className="space-y-4">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E7E5DF]">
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
            <span className="text-xs font-semibold text-[#1C1917]">
              Evidence &amp; Redline Studio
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
              <span className="text-[10px] text-[#78716C] font-mono">
                Lineage Anchor
              </span>
            )}
          </div>
        </div>

        {/* Structured Evidence Citation Details */}
        <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF] text-xs">
          <div>
            <span className="text-[10px] text-[#78716C] uppercase font-semibold tracking-wider block">
              Document
            </span>
            <span className="font-medium text-[#1C1917] truncate block text-[11px]" title={documentName}>
              {documentName}
            </span>
          </div>

          <div>
            <span className="text-[10px] text-[#78716C] uppercase font-semibold tracking-wider block">
              Page No.
            </span>
            <span className="font-mono font-medium text-[#1C1917] text-[11px]">
              Page {clause.pageNumber}
            </span>
          </div>

          <div>
            <span className="text-[10px] text-[#78716C] uppercase font-semibold tracking-wider block">
              Clause
            </span>
            <span className="font-mono font-semibold text-[#14532D] text-[11px]">
              {clause.clauseNumber}
            </span>
          </div>
        </div>

        {/* Raw Document Evidence Quote */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] text-[#57534E] uppercase tracking-wider font-semibold block">
              Exact Raw Document Evidence
            </span>
            <span className="text-[10px] font-mono text-[#78716C]">
              Verified OCR Excerpt
            </span>
          </div>
          <div className="p-3.5 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF] text-xs text-[#1C1917] font-serif leading-relaxed italic border-l-2 border-l-[#B91C1C]">
            &ldquo;{clause.fullExcerpt}&rdquo;
          </div>
        </div>

        {/* Finding Summary & Risk Impact */}
        <div className="space-y-1 text-xs">
          <span className="text-[10px] text-[#57534E] uppercase tracking-wider font-semibold block">
            Analysis &amp; Potential Impact
          </span>
          <p className="text-[#57534E] leading-relaxed text-[11px]">
            {clause.analysisSummary}
          </p>
          {clause.riskDetails && (
            <div className="p-2 rounded bg-[#FFFBEB] border border-[#FDE68A] text-[#57534E] text-[11px] leading-relaxed flex items-start gap-1.5 mt-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-[#B45309] flex-shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#B45309]">Caveat:</strong> {clause.riskDetails}
              </span>
            </div>
          )}
        </div>

        {/* INTERACTIVE AI REDLINE & RERA COUNTER-DRAFT SECTION */}
        <div className="pt-2 border-t border-[#E7E5DF] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#14532D]" />
              <h4 className="text-xs font-bold text-[#1C1917] tracking-tight">
                AI Redline & RERA Counter-Draft
              </h4>
            </div>
            {isAccepted && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] font-semibold flex items-center gap-1">
                <Check className="w-3 h-3 text-[#15803D]" />
                <span>In Requisition Addendum</span>
              </span>
            )}
          </div>

          {/* 3 Selectable Negotiation Postures */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#F4F2EC] border border-[#E7E5DF]">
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
                      ? "bg-[#14532D] text-white shadow-sm font-semibold"
                      : "text-[#57534E] hover:text-[#1C1917] hover:bg-white/60"
                  )}
                  type="button"
                >
                  <Icon className={cn("w-3 h-3 flex-shrink-0", isActive ? "text-[#BBF7D0]" : "text-[#78716C]")} />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Posture Description Badge */}
          <div className="text-[11px] text-[#57534E] bg-[#F9F8F5] border border-[#E7E5DF] rounded-lg p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#14532D]">
                {currentOption.title}
              </span>
              <span className="text-[10px] text-[#78716C] font-mono">
                {selectedPosture}
              </span>
            </div>
            <p className="text-[10px] text-[#57534E] leading-normal">
              <strong>Statutory Grounding:</strong> {currentOption.statutoryGrounding}
            </p>
          </div>

          {/* Git-Style Inline Diff Canvas on Warm Paper */}
          <div className="rounded-lg border border-[#E7E5DF] bg-white overflow-hidden text-xs shadow-sm">
            <div className="bg-[#F9F8F5] px-3 py-1.5 border-b border-[#E7E5DF] flex items-center justify-between text-[10px] font-mono text-[#57534E]">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1 text-[#B91C1C]">
                  <span className="w-2 h-2 rounded-full bg-[#B91C1C]" />
                  <span>- Original Developer Clause</span>
                </span>
                <span className="flex items-center gap-1 text-[#15803D]">
                  <span className="w-2 h-2 rounded-full bg-[#15803D]" />
                  <span>+ Statutory RERA Redline</span>
                </span>
              </div>
              <span>{clause.clauseNumber}</span>
            </div>

            <div className="p-3 space-y-2 text-[11px] leading-relaxed">
              {/* Original Redline (Deleted) */}
              <div className="p-2.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#1C1917] font-serif">
                <div className="flex items-center gap-1.5 mb-1 text-[10px] font-sans font-semibold text-[#B91C1C] uppercase tracking-wider">
                  <span className="px-1.5 py-0.2 rounded bg-white border border-[#FECACA] font-mono text-[9px]">
                    - DELETION
                  </span>
                  <span>Risky Developer Wording</span>
                </div>
                <p className="line-through decoration-[#B91C1C]/70 opacity-90 pl-1">
                  &ldquo;{currentOption.diffOriginal}&rdquo;
                </p>
              </div>

              {/* Proposed Replacement (Added) */}
              <div className="p-2.5 rounded bg-[#F0FDF4] border border-[#BBF7D0] text-[#1C1917] font-serif">
                <div className="flex items-center gap-1.5 mb-1 text-[10px] font-sans font-semibold text-[#15803D] uppercase tracking-wider">
                  <span className="px-1.5 py-0.2 rounded bg-white border border-[#BBF7D0] font-mono text-[9px]">
                    + REPLACEMENT
                  </span>
                  <span>Statutory Counter-Draft</span>
                </div>
                <p className="font-medium text-[#1C1917] pl-1">
                  &ldquo;{currentOption.counterDraft}&rdquo;
                </p>
              </div>
            </div>

            <div className="px-3 pb-3 pt-1">
              <span className="text-[10px] text-[#57534E] uppercase font-semibold tracking-wider block mb-1">
                Remediation Protections Added:
              </span>
              <ul className="space-y-1 text-[10px] text-[#57534E]">
                {currentOption.keyChanges.map((change, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-[#15803D] flex-shrink-0 mt-0.5" />
                    <span>{change}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <Button
              type="button"
              variant={isAccepted ? "secondary" : "emerald"}
              size="sm"
              onClick={handleAccept}
              className={cn(
                "w-full text-xs gap-1.5 justify-center",
                isAccepted &&
                  "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]"
              )}
            >
              {isAccepted ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Redline Accepted (Remediated)</span>
                </>
              ) : (
                <>
                  <FileCheck2 className="w-3.5 h-3.5 text-[#BBF7D0]" />
                  <span>Accept Redline into Addendum</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={handleCopy}
              className="w-full text-xs gap-1.5 justify-center"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803D]" />
                  <span className="text-[#15803D] font-medium">Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#57534E]" />
                  <span>Copy Counter-Draft</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {onInspectAI && (
          <div className="pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onInspectAI}
              className="w-full text-xs gap-1.5 border-[#BBF7D0] text-[#14532D] hover:bg-[#F0FDF4] justify-center"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#14532D]" />
              <span>Inspect AI Classification & Alternatives</span>
            </Button>
          </div>
        )}
      </div>

      {/* Verified Status Banner */}
      <div className="p-3 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF] text-[11px] text-[#57534E] flex items-start gap-2 flex-shrink-0">
        <AlertCircle className="w-4 h-4 text-[#14532D] flex-shrink-0 mt-0.5" />
        <div>
          <span className="text-[#1C1917] font-medium block">
            ClauseGuard Statutory Redline Studio
          </span>
          <p className="text-[10px] text-[#78716C] leading-tight">
            Counter-drafts adhere strictly to RERA Model Agreement provisions and consumer precedent for one-sided contract balancing.
          </p>
        </div>
      </div>
    </Card>
  );
}
