"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  FileText,
  Eye,
  Split,
  GitCompare,
  AlertTriangle,
  CheckCircle2,
  AlertOctagon,
  Sparkles,
  ArrowRight,
  BookOpen,
  Layers,
  Scale,
  Maximize2,
} from "lucide-react";
import { ClauseItem } from "@/types/transaction";
import { SeverityBadge } from "@/components/shared/SeverityBadge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
  CROSS_DOCUMENT_DISCREPANCIES,
  CrossDocumentDiscrepancy,
} from "./redlineData";

interface DocumentViewerMockProps {
  activeClauseId?: string;
  selectedClause?: ClauseItem | null;
  documents?: Array<{
    id: string;
    fileName?: string;
    file_name?: string;
    pageCount?: number;
    documentType?: string;
  }>;
  projectName?: string;
  unitNumber?: string;
  className?: string;
  allClauses?: ClauseItem[];
  inconsistencies?: any[];
  onSelectClause?: (clause: ClauseItem) => void;
  initialDocId?: string | null;
}

export function DocumentViewerMock({
  activeClauseId = "cls-01",
  selectedClause,
  documents = [],
  projectName,
  unitNumber,
  className,
  allClauses = [],
  onSelectClause,
  initialDocId,
}: DocumentViewerMockProps) {
  const isSkyView =
    !documents ||
    documents.length === 0 ||
    documents.some((d) =>
      (d.fileName || d.file_name || "").includes("SkyView")
    );

  const docList = React.useMemo(() => {
    return documents && documents.length > 0
      ? documents.map((d) => d.fileName || d.file_name || "Document.pdf")
      : [
          "Builder_Buyer_Agreement_SkyView_A1204.pdf",
          "Allotment_Letter_Signed_A1204.pdf",
          "SkyView_Premium_Brochure_Phase2.pdf",
          "Payment_Schedule_Milestone_Plan.pdf",
        ];
  }, [documents]);

  const [activeDoc, setActiveDoc] = useState<string>(docList[0]);
  const [currentPage, setCurrentPage] = useState<number>(
    selectedClause?.pageNumber || 1
  );
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  // Cross-Document Diff Mode State
  const [isDiffMode, setIsDiffMode] = useState<boolean>(false);
  const [selectedDiscrepancyId, setSelectedDiscrepancyId] = useState<string>(
    CROSS_DOCUMENT_DISCREPANCIES[0].id
  );

  const canvasContainerRef = useRef<HTMLDivElement>(null);

  // Sync active document when initialDocId or docList changes
  useEffect(() => {
    if (initialDocId && documents && documents.length > 0) {
      const target = documents.find((d) => d.id === initialDocId);
      const targetName = target?.fileName || target?.file_name;
      if (targetName && docList.includes(targetName)) {
        setActiveDoc(targetName);
        setCurrentPage(1);
        return;
      }
    }
    if (docList.length > 0 && !docList.includes(activeDoc)) {
      setActiveDoc(docList[0]);
    }
  }, [initialDocId, documents, docList, activeDoc]);

  // Synchronized Clause Highlighting & Auto-Scroll
  useEffect(() => {
    if (selectedClause) {
      if (selectedClause.pageNumber) {
        setCurrentPage(selectedClause.pageNumber);
      }

      // If in diff mode, check if selected clause corresponds to one of our cross-document discrepancies
      const matchingDiscrepancy = CROSS_DOCUMENT_DISCREPANCIES.find(
        (d) => d.relatedClauseId === selectedClause.id
      );
      if (matchingDiscrepancy) {
        setSelectedDiscrepancyId(matchingDiscrepancy.id);
      }

      // Smooth scroll canvas to selected clause element
      const timer = setTimeout(() => {
        const targetElement = document.getElementById(
          `canvas-clause-${selectedClause.id}`
        );
        if (targetElement) {
          targetElement.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [selectedClause, activeClauseId]);

  const displayProject =
    projectName ||
    (isSkyView ? "SkyView Residency" : "Real Estate Transaction");
  const displayUnit =
    unitNumber ||
    (isSkyView ? "Unit No. A-1204, Tower A" : "Unit Record");

  // Determine max pages for current active document
  const getMaxPagesForDoc = (docName: string) => {
    if (docName.includes("Agreement") || docName.includes("BBA")) return 38;
    if (docName.includes("Allotment")) return 6;
    if (docName.includes("Brochure")) return 24;
    if (docName.includes("Schedule") || docName.includes("Payment")) return 3;
    return 15;
  };

  const maxPages = getMaxPagesForDoc(activeDoc);

  const activeDiscrepancy =
    CROSS_DOCUMENT_DISCREPANCIES.find(
      (d) => d.id === selectedDiscrepancyId
    ) || CROSS_DOCUMENT_DISCREPANCIES[0];

  // Helper to test if a clause is remediated
  const isClauseRemediated = (clauseId: string) => {
    const found = allClauses.find((c) => c.id === clauseId);
    return Boolean(found?.isRemediated);
  };

  return (
    <div
      className={cn(
        "flex flex-col h-full bg-zinc-950 border border-surface-border rounded-xl overflow-hidden shadow-2xl",
        className
      )}
    >
      {/* Top Document Viewer Toolbar */}
      <div className="min-h-12 bg-surface border-b border-surface-border px-3 py-2 sm:px-4 flex flex-wrap items-center justify-between gap-2.5 text-xs flex-shrink-0">
        {/* Document Selector & Quick Jump */}
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <select
            value={activeDoc}
            onChange={(e) => {
              setActiveDoc(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-zinc-900 border border-zinc-700/80 rounded px-2.5 py-1 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 truncate max-w-[210px] sm:max-w-xs font-medium"
            title="Switch Active Document"
          >
            {docList.map((dName, idx) => (
              <option key={idx} value={dName}>
                {dName}
              </option>
            ))}
          </select>
        </div>

        {/* Center: Pagination & Zoom Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Pagination */}
          <div className="flex items-center gap-1 bg-surface-subtle border border-surface-border rounded px-1.5 py-0.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1 || isDiffMode}
              className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 transition-colors"
              aria-label="Previous Page"
              title="Previous Page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] text-zinc-300 px-1.5 min-w-[85px] text-center">
              {isDiffMode ? "Diff Canvas" : `Page ${currentPage} of ${maxPages}`}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(maxPages, p + 1))}
              disabled={currentPage >= maxPages || isDiffMode}
              className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 transition-colors"
              aria-label="Next Page"
              title="Next Page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Zoom */}
          <div className="hidden sm:flex items-center gap-1 bg-surface-subtle border border-surface-border rounded px-1.5 py-0.5">
            <button
              onClick={() => setZoomLevel((z) => Math.max(75, z - 10))}
              className="p-1 text-zinc-400 hover:text-white transition-colors"
              aria-label="Zoom out"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] text-zinc-300 w-10 text-center">
              {zoomLevel}%
            </span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(150, z + 10))}
              className="p-1 text-zinc-400 hover:text-white transition-colors"
              aria-label="Zoom in"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Side-by-Side Cross-Document Diff Mode Toggle Button */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={isDiffMode ? "primary" : "secondary"}
            onClick={() => setIsDiffMode(!isDiffMode)}
            className={cn(
              "h-8 px-2.5 text-xs gap-1.5 transition-all",
              isDiffMode
                ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/40 border-emerald-400"
                : "border-zinc-700 bg-zinc-900/90 text-zinc-300 hover:bg-zinc-800 hover:text-white"
            )}
            title="Toggle Side-by-Side Cross-Document Discrepancies Comparison"
          >
            <Split className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-medium">
              {isDiffMode ? "Cross-Doc Diff: Active" : "Compare Cross-Document Discrepancies"}
            </span>
          </Button>
        </div>
      </div>

      {/* Main Document Viewport / Canvas Area */}
      <div
        ref={canvasContainerRef}
        className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center bg-zinc-950/80 custom-scrollbar relative"
      >
        {isDiffMode ? (
          /* ========================================================================= */
          /* SIDE-BY-SIDE CROSS-DOCUMENT CONFLICT DIFF CANVAS                         */
          /* ========================================================================= */
          <div className="w-full max-w-4xl space-y-4">
            {/* Diff Header Banner */}
            <div className="p-3.5 rounded-lg bg-surface border border-surface-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded bg-purple-500/10 border border-purple-500/30 text-purple-400">
                  <GitCompare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white flex items-center gap-2">
                    <span>Cross-Document Conflict Studio</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/30 text-rose-300">
                      Discrepancy Detected
                    </span>
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Comparing marketing collateral representations against executed agreement covenants
                  </p>
                </div>
              </div>

              {/* Close Diff Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsDiffMode(false)}
                className="h-7 text-xs text-zinc-400 hover:text-white self-start sm:self-auto"
              >
                Return to Single Document
              </Button>
            </div>

            {/* Discrepancy Switcher Tabs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {CROSS_DOCUMENT_DISCREPANCIES.map((disc) => {
                const isSelected = selectedDiscrepancyId === disc.id;
                return (
                  <button
                    key={disc.id}
                    onClick={() => setSelectedDiscrepancyId(disc.id)}
                    type="button"
                    className={cn(
                      "p-3 rounded-lg border text-left transition-all space-y-1.5",
                      isSelected
                        ? "bg-zinc-800 border-emerald-500/80 shadow-lg shadow-emerald-950/20 ring-1 ring-emerald-500/30"
                        : "bg-surface-subtle/80 border-surface-border hover:bg-surface-subtle hover:border-zinc-700"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-zinc-400">
                        {disc.category}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-rose-950/40 border border-rose-800/50 text-rose-300">
                        {disc.metric}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-zinc-100 truncate">
                      {disc.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* SIDE-BY-SIDE SPLIT PANELS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-serif">
              {/* LEFT PANEL: Document A (Brochure / Allotment / Statutory Standard) */}
              <div className="rounded-xl border border-rose-900/40 bg-zinc-950 p-4 sm:p-5 flex flex-col justify-between space-y-4 shadow-lg shadow-rose-950/10">
                <div className="space-y-3 font-sans">
                  {/* Doc A Header */}
                  <div className="flex items-center justify-between pb-2.5 border-b border-zinc-800">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/15 border border-rose-500/30 text-rose-300">
                        DOC A
                      </span>
                      <span className="text-xs font-bold text-zinc-200 truncate">
                        {activeDiscrepancy.docA.type}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-400">
                      Page {activeDiscrepancy.docA.page}
                    </span>
                  </div>

                  <span className="text-[11px] font-mono text-zinc-400 block truncate">
                    📄 {activeDiscrepancy.docA.name}
                  </span>
                </div>

                {/* Doc A Excerpt with Red Strikethrough Diff Highlight */}
                <div className="p-4 rounded-lg bg-rose-950/20 border border-rose-900/50 text-xs text-zinc-200 leading-relaxed font-serif relative">
                  <div className="text-[10px] font-sans font-bold text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                    <span>Promised Representation Excerpt</span>
                  </div>
                  <p className="italic">
                    &ldquo;
                    {activeDiscrepancy.docA.excerpt.split(activeDiscrepancy.docA.highlight).map((part, i, arr) => (
                      <React.Fragment key={i}>
                        {part}
                        {i < arr.length - 1 && (
                          <span className="bg-rose-500/30 text-rose-200 font-bold px-1.5 py-0.5 rounded line-through decoration-rose-400 font-sans mx-1 border border-rose-500/40">
                            {activeDiscrepancy.docA.highlight}
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                    &rdquo;
                  </p>
                </div>

                {/* Doc A Metadata Footer */}
                <div className="pt-2 border-t border-zinc-900 flex items-center justify-between text-[10px] text-zinc-500 font-sans">
                  <span>Pre-Contract Representation</span>
                  <span className="text-rose-400/90 font-medium">Potential Misleading Statement</span>
                </div>
              </div>

              {/* RIGHT PANEL: Document B (Executed Builder-Buyer Agreement) */}
              <div className="rounded-xl border border-emerald-900/40 bg-zinc-950 p-4 sm:p-5 flex flex-col justify-between space-y-4 shadow-lg shadow-emerald-950/10">
                <div className="space-y-3 font-sans">
                  {/* Doc B Header */}
                  <div className="flex items-center justify-between pb-2.5 border-b border-zinc-800">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                        DOC B
                      </span>
                      <span className="text-xs font-bold text-zinc-200 truncate">
                        {activeDiscrepancy.docB.type}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-400">
                      {activeDiscrepancy.docB.clauseNumber || "Clause"} • Page {activeDiscrepancy.docB.page}
                    </span>
                  </div>

                  <span className="text-[11px] font-mono text-zinc-400 block truncate">
                    📜 {activeDiscrepancy.docB.name}
                  </span>
                </div>

                {/* Doc B Excerpt with Green/Amber Binding Diff Highlight */}
                <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-900/50 text-xs text-zinc-200 leading-relaxed font-serif relative">
                  <div className="text-[10px] font-sans font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Binding Agreement Excerpt</span>
                  </div>
                  <p className="italic">
                    &ldquo;
                    {activeDiscrepancy.docB.excerpt.split(activeDiscrepancy.docB.highlight).map((part, i, arr) => (
                      <React.Fragment key={i}>
                        {part}
                        {i < arr.length - 1 && (
                          <span className="bg-emerald-500/25 text-emerald-200 font-bold px-1.5 py-0.5 rounded font-sans mx-1 border border-emerald-500/40 shadow-sm">
                            {activeDiscrepancy.docB.highlight}
                          </span>
                        )}
                      </React.Fragment>
                    ))}
                    &rdquo;
                  </p>
                </div>

                {/* Doc B Metadata Footer */}
                <div className="pt-2 border-t border-zinc-900 flex items-center justify-between text-[10px] text-zinc-500 font-sans">
                  <span>Standard Developer Form</span>
                  <span className="text-emerald-400 font-medium">Subject to Statutory Override</span>
                </div>
              </div>
            </div>

            {/* Bottom Conflict Legal Analysis & Remediation Card */}
            <div className="p-4 rounded-xl bg-surface border border-surface-border space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-200 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-emerald-400" />
                  <span>RERA Statutory Harmonization & Remedy</span>
                </span>
                <span className="text-[11px] font-mono text-zinc-400">
                  Variance: <strong className="text-rose-400">{activeDiscrepancy.metric}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
                <div className="p-3 rounded-lg bg-surface-subtle border border-surface-border/60">
                  <span className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider block mb-1">
                    Conflict Impact Analysis:
                  </span>
                  <p className="text-zinc-300 text-[11px]">
                    {activeDiscrepancy.conflictAnalysis}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-900/40">
                  <span className="text-[10px] text-emerald-400 uppercase font-semibold tracking-wider block mb-1">
                    Statutory RERA Safeguard:
                  </span>
                  <p className="text-emerald-200 text-[11px]">
                    {activeDiscrepancy.reraRemedy}
                  </p>
                </div>
              </div>

              {/* Action Button: Jump to related clause in redline drawer */}
              <div className="flex justify-end pt-1">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    const related = allClauses.find(
                      (c) => c.id === activeDiscrepancy.relatedClauseId
                    );
                    if (related && onSelectClause) {
                      onSelectClause(related);
                    }
                    setIsDiffMode(false);
                  }}
                  className="text-xs gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  <span>Inspect & Redline Related Clause</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          /* ========================================================================= */
          /* SINGLE DOCUMENT INSPECTION CANVAS WITH SYNCHRONIZED HIGHLIGHTING          */
          /* ========================================================================= */
          <div
            className="w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-sm shadow-2xl p-6 sm:p-12 text-zinc-300 font-serif leading-relaxed text-xs relative select-text transition-transform duration-200"
            style={{
              transform: `scale(${zoomLevel / 100})`,
              transformOrigin: "top center",
            }}
          >
            {/* Legal Deed Watermark & Certified Header */}
            <div className="border-b border-zinc-800 pb-4 mb-6 text-center font-sans">
              <div className="inline-block px-3 py-1 rounded bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-400 uppercase tracking-widest font-mono">
                Certified Legal Record • Document Intelligence Canvas
              </div>
              <h2 className="text-sm font-bold text-zinc-100 mt-2 font-serif tracking-normal uppercase">
                {activeDoc.replace(/_/g, " ").replace(/\.pdf$/i, "")}
              </h2>
              <p className="text-[11px] text-zinc-500 font-sans mt-0.5">
                {displayUnit} • {displayProject}
              </p>
            </div>

            {/* Document Content Rendering depending on Active Document */}
            {activeDoc.includes("Brochure") ? (
              /* BROCHURE DOCUMENT CANVAS */
              <div className="space-y-6 font-serif text-[11px] text-zinc-300 leading-normal">
                <div className="p-4 rounded-lg bg-zinc-900/60 border border-zinc-800 text-center font-sans space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold">
                    Official Project Sales Brochure • Phase 2
                  </span>
                  <h3 className="text-base font-bold text-white">
                    SkyView Residency — Luxury Residences
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Sector 62, Golf Course Extension Road, Gurgaon
                  </p>
                </div>

                <div>
                  <h4 className="font-bold text-zinc-200 font-sans text-xs mb-1 uppercase tracking-wide">
                    SECTION 4: UNIT SPECIFICATIONS & RESIDENCE TYPOLOGY
                  </h4>
                  <div
                    id="canvas-clause-cls-03"
                    className={cn(
                      "p-3.5 rounded-lg transition-all duration-200 border",
                      activeClauseId === "cls-03"
                        ? "bg-rose-950/20 border-rose-500 ring-2 ring-rose-500/30 shadow-lg"
                        : "bg-zinc-900/40 border-zinc-800 hover:border-zinc-700"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-rose-400 text-xs">
                        Type 3BHK Elite Residence Specifications:
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-300">
                        Discrepancy Source
                      </span>
                    </div>
                    <p className="leading-relaxed">
                      &ldquo;Type 3BHK Elite Residence: Carpet Area: <strong className="text-white bg-rose-500/20 px-1 py-0.5 rounded">1450 sq.ft (134.7 sq.m)</strong> | Super Built-up: 1820 sq.ft. Includes expansive 80 sq.ft double-height sundeck balcony with panoramic views.&rdquo;
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-zinc-200 font-sans text-xs uppercase tracking-wide">
                    SECTION 6: AMENITIES & LIFESTYLE FEATURES
                  </h4>
                  <p className="text-zinc-400 leading-relaxed">
                    Designed by international architects featuring 60,000 sq.ft clubhouse, temperature-controlled Olympic lap pool, private screening cinema, and automated smart-home infrastructure.
                  </p>
                </div>
              </div>
            ) : activeDoc.includes("Allotment") ? (
              /* ALLOTMENT LETTER DOCUMENT CANVAS */
              <div className="space-y-6 font-serif text-[11px] text-zinc-300 leading-normal">
                <div className="p-3.5 rounded bg-zinc-900/60 border border-zinc-800 font-sans text-xs space-y-1">
                  <div className="flex justify-between text-zinc-400 text-[10px] font-mono">
                    <span>REF: SKY/ALLOT/2026/A-1204</span>
                    <span>DATE: 18 SEPTEMBER 2026</span>
                  </div>
                  <h3 className="font-bold text-zinc-100 text-sm">
                    LETTER OF ALLOTMENT — UNIT NO. A-1204
                  </h3>
                </div>

                <div>
                  <h4 className="font-bold text-zinc-200 font-sans text-xs mb-1 uppercase tracking-wide">
                    PROVISION 2: TARGET POSSESSION DATE & OCCUPANCY
                  </h4>
                  <div
                    id="canvas-clause-cls-01"
                    className={cn(
                      "p-3.5 rounded-lg transition-all duration-200 border",
                      activeClauseId === "cls-01"
                        ? "bg-rose-950/20 border-rose-500 ring-2 ring-rose-500/30 shadow-lg"
                        : "bg-zinc-900/40 border-zinc-800 hover:border-zinc-700"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-rose-400 text-xs">
                        Handover Commitment:
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-300">
                        Discrepancy Source
                      </span>
                    </div>
                    <p className="leading-relaxed">
                      &ldquo;Target possession and handover of Unit A-1204 is projected for <strong className="text-white bg-rose-500/20 px-1 py-0.5 rounded">30th June 2027</strong> upon completion of architectural finishes and MEP installations.&rdquo;
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-zinc-200 font-sans text-xs mb-1 uppercase tracking-wide">
                    PROVISION 3: ADVANCE BOOKING RECEIPT
                  </h4>
                  <p className="text-zinc-400 leading-relaxed">
                    The Promoter acknowledges receipt of ₹14,25,000/- (Rupees Fourteen Lakhs Twenty-Five Thousand only) being 10% booking advance towards provisional allotment.
                  </p>
                </div>
              </div>
            ) : (
              /* BUILDER-BUYER AGREEMENT (MAIN LEGAL DOCUMENT CANVAS) */
              <div className="space-y-6 font-serif text-[11px] text-zinc-300 leading-normal">
                {/* ARTICLE II: RERA REGISTRATION (cls-06) */}
                <div>
                  <h4 className="font-bold text-zinc-200 font-sans text-xs mb-1 uppercase tracking-wide">
                    ARTICLE II: STATUTORY RERA DISCLOSURES
                  </h4>
                  <div
                    id="canvas-clause-cls-06"
                    onClick={() => {
                      const c = allClauses.find((i) => i.id === "cls-06");
                      if (c && onSelectClause) onSelectClause(c);
                    }}
                    className={cn(
                      "p-3.5 rounded-lg transition-all duration-200 border cursor-pointer",
                      isClauseRemediated("cls-06")
                        ? "bg-emerald-950/20 border-emerald-500/80 shadow-md ring-1 ring-emerald-500/30"
                        : activeClauseId === "cls-06"
                        ? "bg-emerald-500/10 border-2 border-emerald-500 shadow-md ring-2 ring-emerald-500/30"
                        : "bg-zinc-900/30 border-zinc-800/80 hover:bg-zinc-900/60"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-emerald-400">
                        Clause 2.1 (Statutory Authority Registration):
                      </span>
                      {isClauseRemediated("cls-06") ? (
                        <SeverityBadge type="VERIFIED" label="Remediated" size="sm" />
                      ) : (
                        <SeverityBadge type="VERIFIED" label="Verified Safe" size="sm" />
                      )}
                    </div>
                    <p className="leading-relaxed">
                      &ldquo;The Project is duly registered under Haryana Real Estate Regulatory Authority (HARERA) vide Registration No. <strong>HRERA-PKL-GGM-1248-2023</strong> dated 14/03/2023, valid up to 31/12/2028.&rdquo;
                    </p>
                  </div>
                </div>

                {/* ARTICLE IV: CARPET AREA & MEASUREMENTS (cls-03) */}
                <div>
                  <h4 className="font-bold text-zinc-200 font-sans text-xs mb-1 uppercase tracking-wide">
                    ARTICLE IV: SPECIFICATIONS & MEASUREMENTS
                  </h4>
                  <div
                    id="canvas-clause-cls-03"
                    onClick={() => {
                      const c = allClauses.find((i) => i.id === "cls-03");
                      if (c && onSelectClause) onSelectClause(c);
                    }}
                    className={cn(
                      "p-3.5 rounded-lg transition-all duration-200 border cursor-pointer",
                      isClauseRemediated("cls-03")
                        ? "bg-emerald-950/20 border-emerald-500/80 shadow-md ring-1 ring-emerald-500/30"
                        : activeClauseId === "cls-03"
                        ? "bg-rose-500/15 border-2 border-rose-500 shadow-lg ring-2 ring-rose-500/30"
                        : "bg-zinc-900/30 border-zinc-800/80 hover:bg-zinc-900/60"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-rose-400">
                        Clause 4.1 (RERA Carpet Area & Variances):
                      </span>
                      {isClauseRemediated("cls-03") ? (
                        <SeverityBadge type="VERIFIED" label="Remediated" size="sm" />
                      ) : (
                        <SeverityBadge type="HIGH" label="High Risk" size="sm" />
                      )}
                    </div>
                    <p className="leading-relaxed">
                      &ldquo;The Allottee hereby agrees that the Apartment has a RERA Carpet Area of <strong>1,380 sq. ft. (128.20 sq. m.)</strong>. The Promoter reserves the right to make architectural adjustments resulting in up to <strong>&plusmn;3% variation</strong> in carpet area without alteration to the agreed Total Consideration.&rdquo;
                    </p>
                  </div>
                </div>

                {/* ARTICLE V: PAYMENT TERMS & DEFAULT INTEREST (cls-02) */}
                <div>
                  <h4 className="font-bold text-zinc-200 font-sans text-xs mb-1 uppercase tracking-wide">
                    ARTICLE V: PAYMENT TERMS & SCHEDULE
                  </h4>
                  <div
                    id="canvas-clause-cls-02"
                    onClick={() => {
                      const c = allClauses.find((i) => i.id === "cls-02");
                      if (c && onSelectClause) onSelectClause(c);
                    }}
                    className={cn(
                      "p-3.5 rounded-lg transition-all duration-200 border cursor-pointer",
                      isClauseRemediated("cls-02")
                        ? "bg-emerald-950/20 border-emerald-500/80 shadow-md ring-1 ring-emerald-500/30"
                        : activeClauseId === "cls-02"
                        ? "bg-rose-500/15 border-2 border-rose-500 shadow-lg ring-2 ring-rose-500/30"
                        : "bg-zinc-900/30 border-zinc-800/80 hover:bg-zinc-900/60"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-rose-400">
                        Clause 5.3 (Late Payment Default Rate):
                      </span>
                      {isClauseRemediated("cls-02") ? (
                        <SeverityBadge type="VERIFIED" label="Remediated" size="sm" />
                      ) : (
                        <SeverityBadge type="HIGH" label="High Risk" size="sm" />
                      )}
                    </div>
                    <p className="leading-relaxed">
                      &ldquo;Time is of the essence in this Agreement. If the Allottee fails to pay any installment on or before the due date, the Allottee shall be liable to pay interest on delayed payment at the rate of <strong>18% per annum compounded monthly</strong> from the due date until full realization of the outstanding installment.&rdquo;
                    </p>
                  </div>
                </div>

                {/* ARTICLE VIII: POSSESSION & DELAY PENALTY (cls-01) */}
                <div>
                  <h4 className="font-bold text-zinc-200 font-sans text-xs mb-1 uppercase tracking-wide">
                    ARTICLE VIII: POSSESSION & CONVEYANCE
                  </h4>
                  <div
                    id="canvas-clause-cls-01"
                    onClick={() => {
                      const c = allClauses.find((i) => i.id === "cls-01");
                      if (c && onSelectClause) onSelectClause(c);
                    }}
                    className={cn(
                      "p-3.5 rounded-lg transition-all duration-200 border cursor-pointer",
                      isClauseRemediated("cls-01")
                        ? "bg-emerald-950/20 border-emerald-500/80 shadow-md ring-1 ring-emerald-500/30"
                        : activeClauseId === "cls-01"
                        ? "bg-rose-500/15 border-2 border-rose-500 shadow-lg ring-2 ring-rose-500/30"
                        : "bg-zinc-900/30 border-zinc-800/80 hover:bg-zinc-900/60"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-rose-400">
                        Clause 8.2 (Developer Delay Compensation):
                      </span>
                      {isClauseRemediated("cls-01") ? (
                        <SeverityBadge type="VERIFIED" label="Remediated" size="sm" />
                      ) : (
                        <SeverityBadge type="CRITICAL" label="Critical Risk" size="sm" />
                      )}
                    </div>
                    <p className="leading-relaxed">
                      &ldquo;In the event of delay in offering possession of the Apartment beyond the agreed completion date and the <strong>grace period of 180 days</strong>, the Promoter shall pay compensation at the rate of <strong>Rs. 5/- (Rupees Five only) per sq. ft. of super area per month</strong> for the period of delay. Such compensation shall be adjusted against dues payable at possession.&rdquo;
                    </p>
                  </div>
                </div>

                {/* ARTICLE XIV: FORFEITURE (cls-04) */}
                <div>
                  <h4 className="font-bold text-zinc-200 font-sans text-xs mb-1 uppercase tracking-wide">
                    ARTICLE XIV: CANCELLATION & FORFEITURE
                  </h4>
                  <div
                    id="canvas-clause-cls-04"
                    onClick={() => {
                      const c = allClauses.find((i) => i.id === "cls-04");
                      if (c && onSelectClause) onSelectClause(c);
                    }}
                    className={cn(
                      "p-3.5 rounded-lg transition-all duration-200 border cursor-pointer",
                      isClauseRemediated("cls-04")
                        ? "bg-emerald-950/20 border-emerald-500/80 shadow-md ring-1 ring-emerald-500/30"
                        : activeClauseId === "cls-04"
                        ? "bg-rose-500/15 border-2 border-rose-500 shadow-lg ring-2 ring-rose-500/30"
                        : "bg-zinc-900/30 border-zinc-800/80 hover:bg-zinc-900/60"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-rose-400">
                        Clause 14.1 (Earnest Money Forfeiture):
                      </span>
                      {isClauseRemediated("cls-04") ? (
                        <SeverityBadge type="VERIFIED" label="Remediated" size="sm" />
                      ) : (
                        <SeverityBadge type="HIGH" label="High Risk" size="sm" />
                      )}
                    </div>
                    <p className="leading-relaxed">
                      &ldquo;In case of cancellation or termination of this Agreement by the Allottee for any reason whatsoever, the Promoter shall forfeit <strong>twenty percent (20%) of the Total Consideration</strong> along with brokerage charges as liquidated damages.&rdquo;
                    </p>
                  </div>
                </div>

                {/* ARTICLE XVIII: DISPUTES (cls-05) */}
                <div>
                  <h4 className="font-bold text-zinc-200 font-sans text-xs mb-1 uppercase tracking-wide">
                    ARTICLE XVIII: DISPUTE RESOLUTION
                  </h4>
                  <div
                    id="canvas-clause-cls-05"
                    onClick={() => {
                      const c = allClauses.find((i) => i.id === "cls-05");
                      if (c && onSelectClause) onSelectClause(c);
                    }}
                    className={cn(
                      "p-3.5 rounded-lg transition-all duration-200 border cursor-pointer",
                      isClauseRemediated("cls-05")
                        ? "bg-emerald-950/20 border-emerald-500/80 shadow-md ring-1 ring-emerald-500/30"
                        : activeClauseId === "cls-05"
                        ? "bg-amber-500/15 border-2 border-amber-500 shadow-lg ring-2 ring-amber-500/30"
                        : "bg-zinc-900/30 border-zinc-800/80 hover:bg-zinc-900/60"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-amber-400">
                        Clause 18.4 (Arbitration & Jurisdiction):
                      </span>
                      {isClauseRemediated("cls-05") ? (
                        <SeverityBadge type="VERIFIED" label="Remediated" size="sm" />
                      ) : (
                        <SeverityBadge type="REVIEW_REQUIRED" label="Review Required" size="sm" />
                      )}
                    </div>
                    <p className="leading-relaxed">
                      &ldquo;Any dispute arising out of this Agreement shall be referred to <strong>sole arbitration appointed by the Promoter</strong>. Courts at New Delhi alone shall have exclusive jurisdiction.&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Document Page Footer */}
            <div className="border-t border-zinc-800/80 pt-6 mt-8 flex justify-between text-[10px] text-zinc-500 font-sans">
              <span>
                {displayProject} — {activeDoc}
              </span>
              <span>
                Page {currentPage} of {maxPages}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Informational Bar */}
      <div className="h-8 bg-surface-subtle border-t border-surface-border px-4 flex items-center justify-between text-[10px] text-zinc-400 flex-shrink-0">
        <span className="flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5 text-emerald-400" />
          <span>Interactive Document Inspection & Diff Canvas</span>
        </span>
        <span className="font-mono text-zinc-500 truncate max-w-xs">
          {isDiffMode ? "Cross-Document Conflict Mode" : activeDoc}
        </span>
      </div>
    </div>
  );
}
