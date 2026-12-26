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
        "flex flex-col h-full bg-[#F4F2EC] border border-[#E7E5DF] rounded-xl overflow-hidden shadow-paper",
        className
      )}
    >
      {/* Top Document Viewer Toolbar */}
      <div className="min-h-12 bg-white border-b border-[#E7E5DF] px-3 py-2 sm:px-4 flex flex-wrap items-center justify-between gap-2.5 text-xs flex-shrink-0">
        {/* Document Selector & Quick Jump */}
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-[#14532D] flex-shrink-0" />
          <select
            value={activeDoc}
            onChange={(e) => {
              setActiveDoc(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-[#F9F8F5] border border-[#E7E5DF] rounded px-2.5 py-1 text-xs text-[#1C1917] focus:outline-none focus:border-[#14532D] truncate max-w-[210px] sm:max-w-xs font-medium"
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
          <div className="flex items-center gap-1 bg-[#F9F8F5] border border-[#E7E5DF] rounded px-1.5 py-0.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1 || isDiffMode}
              className="p-1 text-[#57534E] hover:text-[#1C1917] disabled:opacity-30 transition-colors"
              aria-label="Previous Page"
              title="Previous Page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] text-[#1C1917] px-1.5 min-w-[85px] text-center">
              {isDiffMode ? "Diff Canvas" : `Page ${currentPage} of ${maxPages}`}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(maxPages, p + 1))}
              disabled={currentPage >= maxPages || isDiffMode}
              className="p-1 text-[#57534E] hover:text-[#1C1917] disabled:opacity-30 transition-colors"
              aria-label="Next Page"
              title="Next Page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-1 bg-[#F9F8F5] border border-[#E7E5DF] rounded px-1.5 py-0.5">
            <button
              onClick={() => setZoomLevel((z) => Math.max(75, z - 10))}
              className="p-1 text-[#57534E] hover:text-[#1C1917] transition-colors"
              aria-label="Zoom out"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="font-mono text-[11px] text-[#1C1917] w-10 text-center">
              {zoomLevel}%
            </span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(150, z + 10))}
              className="p-1 text-[#57534E] hover:text-[#1C1917] transition-colors"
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
            variant={isDiffMode ? "emerald" : "secondary"}
            onClick={() => setIsDiffMode(!isDiffMode)}
            className="h-8 px-2.5 text-xs gap-1.5 transition-all"
            title="Toggle Side-by-Side Cross-Document Discrepancies Comparison"
          >
            <Split className={cn("w-3.5 h-3.5", isDiffMode ? "text-[#BBF7D0]" : "text-[#14532D]")} />
            <span className="font-medium">
              {isDiffMode ? "Cross-Doc Diff: Active" : "Compare Cross-Document Discrepancies"}
            </span>
          </Button>
        </div>
      </div>

      {/* Main Document Viewport / Paper Desk Canvas */}
      <div
        ref={canvasContainerRef}
        className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center bg-[#F4F2EC] custom-scrollbar relative"
      >
        {isDiffMode ? (
          /* SIDE-BY-SIDE CROSS-DOCUMENT CONFLICT DIFF CANVAS */
          <div className="w-full max-w-4xl space-y-4">
            <div className="p-3.5 rounded-lg bg-white border border-[#E7E5DF] shadow-paper flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9]">
                  <GitCompare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#1C1917] flex items-center gap-2">
                    <span>Cross-Document Conflict Studio</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C]">
                      Discrepancy Detected
                    </span>
                  </h3>
                  <p className="text-[11px] text-[#57534E]">
                    Comparing marketing collateral representations against executed agreement covenants
                  </p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsDiffMode(false)}
                className="h-7 text-xs self-start sm:self-auto"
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
                        ? "bg-white border-emerald-500 shadow-paper-lift ring-1 ring-[#14532D]/20"
                        : "bg-[#F9F8F5] border-[#E7E5DF] hover:bg-white hover:border-[#D6D3CB]"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-[#57534E]">
                        {disc.category}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C]">
                        {disc.metric}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#1C1917] truncate">
                      {disc.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* SIDE-BY-SIDE SPLIT PANELS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-serif">
              {/* LEFT PANEL: Document A */}
              <div className="rounded-xl border border-[#FECACA] bg-white p-4 sm:p-5 flex flex-col justify-between space-y-4 shadow-paper">
                <div className="space-y-3 font-sans">
                  <div className="flex items-center justify-between pb-2.5 border-b border-[#E7E5DF]">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C]">
                        DOC A
                      </span>
                      <span className="text-xs font-bold text-[#1C1917] truncate">
                        {activeDiscrepancy.docA.type}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-[#78716C]">
                      Page {activeDiscrepancy.docA.page}
                    </span>
                  </div>

                  <span className="text-[11px] font-mono text-[#57534E] block truncate">
                    {activeDiscrepancy.docA.name}
                  </span>
                </div>

                <div className="p-4 rounded-lg bg-[#FEF2F2]/70 border border-[#FECACA] text-xs text-[#1C1917] leading-relaxed font-serif relative">
                  <div className="text-[10px] font-sans font-bold text-[#B91C1C] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#B91C1C] animate-pulse" />
                    <span>Promised Representation Excerpt</span>
                  </div>
                  <p className="italic">
                    &ldquo;
                    {activeDiscrepancy.docA.excerpt
                      .split(activeDiscrepancy.docA.highlight)
                      .map((part, i, arr) => (
                        <React.Fragment key={i}>
                          {part}
                          {i < arr.length - 1 && (
                            <span className="bg-[#FEE2E2] text-[#B91C1C] font-bold px-1.5 py-0.5 rounded line-through decoration-[#B91C1C] font-sans mx-1 border border-[#FECACA]">
                              {activeDiscrepancy.docA.highlight}
                            </span>
                          )}
                        </React.Fragment>
                      ))}
                    &rdquo;
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E7E5DF] flex items-center justify-between text-[10px] text-[#78716C] font-sans">
                  <span>Pre-Contract Representation</span>
                  <span className="text-[#B91C1C] font-medium">Potential Misleading Statement</span>
                </div>
              </div>

              {/* RIGHT PANEL: Document B */}
              <div className="rounded-xl border border-[#BBF7D0] bg-white p-4 sm:p-5 flex flex-col justify-between space-y-4 shadow-paper">
                <div className="space-y-3 font-sans">
                  <div className="flex items-center justify-between pb-2.5 border-b border-[#E7E5DF]">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D]">
                        DOC B
                      </span>
                      <span className="text-xs font-bold text-[#1C1917] truncate">
                        {activeDiscrepancy.docB.type}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-[#78716C]">
                      {activeDiscrepancy.docB.clauseNumber || "Clause"} • Page{" "}
                      {activeDiscrepancy.docB.page}
                    </span>
                  </div>

                  <span className="text-[11px] font-mono text-[#57534E] block truncate">
                    {activeDiscrepancy.docB.name}
                  </span>
                </div>

                <div className="p-4 rounded-lg bg-[#F0FDF4]/70 border border-[#BBF7D0] text-xs text-[#1C1917] leading-relaxed font-serif relative">
                  <div className="text-[10px] font-sans font-bold text-[#15803D] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#15803D]" />
                    <span>Binding Agreement Excerpt</span>
                  </div>
                  <p className="italic">
                    &ldquo;
                    {activeDiscrepancy.docB.excerpt
                      .split(activeDiscrepancy.docB.highlight)
                      .map((part, i, arr) => (
                        <React.Fragment key={i}>
                          {part}
                          {i < arr.length - 1 && (
                            <span className="bg-[#DCFCE7] text-[#14532D] font-bold px-1.5 py-0.5 rounded font-sans mx-1 border border-[#BBF7D0] shadow-sm">
                              {activeDiscrepancy.docB.highlight}
                            </span>
                          )}
                        </React.Fragment>
                      ))}
                    &rdquo;
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E7E5DF] flex items-center justify-between text-[10px] text-[#78716C] font-sans">
                  <span>Standard Developer Form</span>
                  <span className="text-[#15803D] font-medium">Subject to Statutory Override</span>
                </div>
              </div>
            </div>

            {/* Bottom Conflict Legal Analysis & Remediation Card */}
            <div className="p-4 rounded-xl bg-white border border-[#E7E5DF] shadow-paper space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1C1917] flex items-center gap-2">
                  <Scale className="w-4 h-4 text-[#14532D]" />
                  <span>RERA Statutory Harmonization &amp; Remedy</span>
                </span>
                <span className="text-[11px] font-mono text-[#57534E]">
                  Variance: <strong className="text-[#B91C1C]">{activeDiscrepancy.metric}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs leading-relaxed">
                <div className="p-3 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF]">
                  <span className="text-[10px] text-[#57534E] uppercase font-semibold tracking-wider block mb-1">
                    Conflict Impact Analysis:
                  </span>
                  <p className="text-[#1C1917] text-[11px]">
                    {activeDiscrepancy.conflictAnalysis}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0]">
                  <span className="text-[10px] text-[#15803D] uppercase font-semibold tracking-wider block mb-1">
                    Statutory RERA Safeguard:
                  </span>
                  <p className="text-[#1C1917] text-[11px]">
                    {activeDiscrepancy.reraRemedy}
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <Button
                  size="sm"
                  variant="emerald"
                  onClick={() => {
                    const related = allClauses.find(
                      (c) => c.id === activeDiscrepancy.relatedClauseId
                    );
                    if (related && onSelectClause) {
                      onSelectClause(related);
                    }
                    setIsDiffMode(false);
                  }}
                  className="text-xs gap-1.5"
                >
                  <span>Inspect &amp; Redline Related Clause</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          /* SINGLE DOCUMENT INSPECTION CANVAS WITH AUTHENTIC LEGAL PAPER SHEET */
          <div
            className="w-full max-w-2xl bg-white border border-[#E7E5DF] rounded-sm shadow-paper-deep p-6 sm:p-12 text-[#1C1917] font-serif leading-relaxed text-xs relative select-text transition-transform duration-200"
            style={{
              transform: `scale(${zoomLevel / 100})`,
              transformOrigin: "top center",
            }}
          >
            {/* Legal Deed Header */}
            <div className="border-b border-[#E7E5DF] pb-4 mb-6 text-center font-sans">
              <div className="inline-block px-3 py-1 rounded bg-[#F9F8F5] border border-[#E7E5DF] text-[10px] text-[#57534E] uppercase tracking-widest font-mono">
                Certified Legal Record • Document Intelligence Canvas
              </div>
              <h2 className="text-sm font-bold text-[#1C1917] mt-2 font-serif tracking-normal uppercase">
                {activeDoc.replace(/_/g, " ").replace(/\.pdf$/i, "")}
              </h2>
              <p className="text-[11px] text-[#78716C] font-sans mt-0.5">
                {displayUnit} • {displayProject}
              </p>
            </div>

            {activeDoc.includes("Brochure") ? (
              <div className="space-y-6 font-serif text-[11px] text-[#57534E] leading-normal">
                <div className="p-4 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF] text-center font-sans space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#14532D] font-bold">
                    Official Project Sales Brochure • Phase 2
                  </span>
                  <h3 className="text-base font-bold text-[#1C1917]">
                    {displayProject} — Luxury Residences
                  </h3>
                </div>

                <div>
                  <h4 className="font-bold text-[#1C1917] font-sans text-xs mb-1 uppercase tracking-wide">
                    SECTION 4: UNIT SPECIFICATIONS &amp; RESIDENCE TYPOLOGY
                  </h4>
                  <div
                    id="canvas-clause-cls-03"
                    className={cn(
                      "p-3.5 rounded-lg transition-all duration-200 border",
                      activeClauseId === "cls-03"
                        ? "bg-[#FEF2F2] border-rose-500 ring-2 ring-rose-500/20 shadow-paper"
                        : "bg-[#F9F8F5] border-[#E7E5DF] hover:border-[#D6D3CB]"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-[#B91C1C] text-xs">
                        Type 3BHK Elite Residence Specifications:
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-[#FECACA] text-[#B91C1C]">
                        Discrepancy Source
                      </span>
                    </div>
                    <p className="leading-relaxed text-[#1C1917]">
                      &ldquo;Type 3BHK Elite Residence: Carpet Area:{" "}
                      <strong className="text-[#B91C1C] bg-[#FEE2E2] px-1 py-0.5 rounded">
                        1450 sq.ft (134.7 sq.m)
                      </strong>{" "}
                      | Super Built-up: 1820 sq.ft. Includes expansive 80 sq.ft double-height sundeck balcony with panoramic views.&rdquo;
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-[#1C1917] font-sans text-xs uppercase tracking-wide">
                    SECTION 6: AMENITIES &amp; LIFESTYLE FEATURES
                  </h4>
                  <p className="text-[#57534E] leading-relaxed">
                    Designed by international architects featuring clubhouse, temperature-controlled lap pool, and smart-home infrastructure.
                  </p>
                </div>
              </div>
            ) : activeDoc.includes("Allotment") ? (
              <div className="space-y-6 font-serif text-[11px] text-[#57534E] leading-normal">
                <div className="p-3.5 rounded bg-[#F9F8F5] border border-[#E7E5DF] font-sans text-xs space-y-1">
                  <div className="flex justify-between text-[#78716C] text-[10px] font-mono">
                    <span>REF: ALLOTMENT RECORD</span>
                    <span>VERIFIED FILING</span>
                  </div>
                  <h3 className="font-bold text-[#1C1917] text-sm">
                    LETTER OF ALLOTMENT — {displayUnit}
                  </h3>
                </div>

                <div>
                  <h4 className="font-bold text-[#1C1917] font-sans text-xs mb-1 uppercase tracking-wide">
                    PROVISION 2: TARGET POSSESSION DATE &amp; OCCUPANCY
                  </h4>
                  <div
                    id="canvas-clause-cls-01"
                    className={cn(
                      "p-3.5 rounded-lg transition-all duration-200 border",
                      activeClauseId === "cls-01"
                        ? "bg-[#FEF2F2] border-rose-500 ring-2 ring-rose-500/20 shadow-paper"
                        : "bg-[#F9F8F5] border-[#E7E5DF] hover:border-[#D6D3CB]"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-[#B91C1C] text-xs">
                        Handover Commitment:
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white border border-[#FECACA] text-[#B91C1C]">
                        Discrepancy Source
                      </span>
                    </div>
                    <p className="leading-relaxed text-[#1C1917]">
                      &ldquo;Target possession and handover of the unit is projected for{" "}
                      <strong className="text-[#B91C1C] bg-[#FEE2E2] px-1 py-0.5 rounded">
                        30th June 2027
                      </strong>{" "}
                      upon completion of architectural finishes and MEP installations.&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6 font-serif text-[11px] text-[#57534E] leading-normal">
                {/* ARTICLE II: RERA REGISTRATION (cls-06) */}
                <div>
                  <h4 className="font-bold text-[#1C1917] font-sans text-xs mb-1 uppercase tracking-wide">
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
                        ? "bg-[#F0FDF4] border-emerald-500 shadow-paper ring-1 ring-emerald-500/20"
                        : activeClauseId === "cls-06"
                        ? "bg-[#F0FDF4] border-2 border-emerald-500 shadow-paper ring-2 ring-emerald-500/20"
                        : "bg-[#F9F8F5] border-[#E7E5DF] hover:bg-white"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-[#15803D]">
                        Clause 2.1 (Statutory Authority Registration):
                      </span>
                      {isClauseRemediated("cls-06") ? (
                        <SeverityBadge type="VERIFIED" label="Remediated" size="sm" />
                      ) : (
                        <SeverityBadge type="VERIFIED" label="Verified Safe" size="sm" />
                      )}
                    </div>
                    <p className="leading-relaxed text-[#1C1917]">
                      &ldquo;The Project is duly registered under the Real Estate Regulatory Authority (RERA) in accordance with statutory disclosure mandates.&rdquo;
                    </p>
                  </div>
                </div>

                {/* ARTICLE IV: CARPET AREA & MEASUREMENTS (cls-03) */}
                <div>
                  <h4 className="font-bold text-[#1C1917] font-sans text-xs mb-1 uppercase tracking-wide">
                    ARTICLE IV: SPECIFICATIONS &amp; MEASUREMENTS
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
                        ? "bg-[#F0FDF4] border-emerald-500 shadow-paper ring-1 ring-emerald-500/20"
                        : activeClauseId === "cls-03"
                        ? "bg-[#FEF2F2] border-2 border-rose-500 shadow-paper ring-2 ring-rose-500/20"
                        : "bg-[#F9F8F5] border-[#E7E5DF] hover:bg-white"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-[#B91C1C]">
                        Clause 4.1 (RERA Carpet Area &amp; Variances):
                      </span>
                      {isClauseRemediated("cls-03") ? (
                        <SeverityBadge type="VERIFIED" label="Remediated" size="sm" />
                      ) : (
                        <SeverityBadge type="HIGH" label="High Risk" size="sm" />
                      )}
                    </div>
                    <p className="leading-relaxed text-[#1C1917]">
                      &ldquo;The Allottee hereby agrees that the Apartment has a RERA Carpet Area of <strong>1,380 sq. ft. (128.20 sq. m.)</strong>. The Promoter reserves the right to make architectural adjustments resulting in up to <strong>&plusmn;3% variation</strong> in carpet area without alteration to the agreed Total Consideration.&rdquo;
                    </p>
                  </div>
                </div>

                {/* ARTICLE V: PAYMENT TERMS & DEFAULT INTEREST (cls-02) */}
                <div>
                  <h4 className="font-bold text-[#1C1917] font-sans text-xs mb-1 uppercase tracking-wide">
                    ARTICLE V: PAYMENT TERMS &amp; SCHEDULE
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
                        ? "bg-[#F0FDF4] border-emerald-500 shadow-paper ring-1 ring-emerald-500/20"
                        : activeClauseId === "cls-02"
                        ? "bg-[#FEF2F2] border-2 border-rose-500 shadow-paper ring-2 ring-rose-500/20"
                        : "bg-[#F9F8F5] border-[#E7E5DF] hover:bg-white"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-[#B91C1C]">
                        Clause 5.3 (Late Payment Default Rate):
                      </span>
                      {isClauseRemediated("cls-02") ? (
                        <SeverityBadge type="VERIFIED" label="Remediated" size="sm" />
                      ) : (
                        <SeverityBadge type="HIGH" label="High Risk" size="sm" />
                      )}
                    </div>
                    <p className="leading-relaxed text-[#1C1917]">
                      &ldquo;Time is of the essence in this Agreement. If the Allottee fails to pay any installment on or before the due date, the Allottee shall be liable to pay interest on delayed payment at the rate of <strong>18% per annum compounded monthly</strong> from the due date until full realization of the outstanding installment.&rdquo;
                    </p>
                  </div>
                </div>

                {/* ARTICLE VIII: POSSESSION & DELAY PENALTY (cls-01) */}
                <div>
                  <h4 className="font-bold text-[#1C1917] font-sans text-xs mb-1 uppercase tracking-wide">
                    ARTICLE VIII: POSSESSION &amp; CONVEYANCE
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
                        ? "bg-[#F0FDF4] border-emerald-500 shadow-paper ring-1 ring-emerald-500/20"
                        : activeClauseId === "cls-01"
                        ? "bg-[#FEF2F2] border-2 border-rose-500 shadow-paper ring-2 ring-rose-500/20"
                        : "bg-[#F9F8F5] border-[#E7E5DF] hover:bg-white"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-[#B91C1C]">
                        Clause 8.2 (Developer Delay Compensation):
                      </span>
                      {isClauseRemediated("cls-01") ? (
                        <SeverityBadge type="VERIFIED" label="Remediated" size="sm" />
                      ) : (
                        <SeverityBadge type="CRITICAL" label="Critical Risk" size="sm" />
                      )}
                    </div>
                    <p className="leading-relaxed text-[#1C1917]">
                      &ldquo;In the event of delay in offering possession of the Apartment beyond the agreed completion date and the <strong>grace period of 180 days</strong>, the Promoter shall pay compensation at the rate of <strong>Rs. 5/- (Rupees Five only) per sq. ft. of super area per month</strong> for the period of delay.&rdquo;
                    </p>
                  </div>
                </div>

                {/* ARTICLE XIV: FORFEITURE (cls-04) */}
                <div>
                  <h4 className="font-bold text-[#1C1917] font-sans text-xs mb-1 uppercase tracking-wide">
                    ARTICLE XIV: CANCELLATION &amp; FORFEITURE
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
                        ? "bg-[#F0FDF4] border-emerald-500 shadow-paper ring-1 ring-emerald-500/20"
                        : activeClauseId === "cls-04"
                        ? "bg-[#FEF2F2] border-2 border-rose-500 shadow-paper ring-2 ring-rose-500/20"
                        : "bg-[#F9F8F5] border-[#E7E5DF] hover:bg-white"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-[#B91C1C]">
                        Clause 14.1 (Earnest Money Forfeiture):
                      </span>
                      {isClauseRemediated("cls-04") ? (
                        <SeverityBadge type="VERIFIED" label="Remediated" size="sm" />
                      ) : (
                        <SeverityBadge type="HIGH" label="High Risk" size="sm" />
                      )}
                    </div>
                    <p className="leading-relaxed text-[#1C1917]">
                      &ldquo;In case of cancellation or termination of this Agreement by the Allottee for any reason whatsoever, the Promoter shall forfeit <strong>twenty percent (20%) of the Total Consideration</strong> along with brokerage charges as liquidated damages.&rdquo;
                    </p>
                  </div>
                </div>

                {/* ARTICLE XVIII: DISPUTES (cls-05) */}
                <div>
                  <h4 className="font-bold text-[#1C1917] font-sans text-xs mb-1 uppercase tracking-wide">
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
                        ? "bg-[#F0FDF4] border-emerald-500 shadow-paper ring-1 ring-emerald-500/20"
                        : activeClauseId === "cls-05"
                        ? "bg-[#FFFBEB] border-2 border-amber-500 shadow-paper ring-2 ring-amber-500/20"
                        : "bg-[#F9F8F5] border-[#E7E5DF] hover:bg-white"
                    )}
                  >
                    <div className="flex items-center justify-between mb-1.5 font-sans">
                      <span className="font-bold text-[#B45309]">
                        Clause 18.4 (Arbitration &amp; Jurisdiction):
                      </span>
                      {isClauseRemediated("cls-05") ? (
                        <SeverityBadge type="VERIFIED" label="Remediated" size="sm" />
                      ) : (
                        <SeverityBadge type="REVIEW_REQUIRED" label="Review Required" size="sm" />
                      )}
                    </div>
                    <p className="leading-relaxed text-[#1C1917]">
                      &ldquo;Any dispute arising out of this Agreement shall be referred to <strong>sole arbitration appointed by the Promoter</strong>. Courts at New Delhi alone shall have exclusive jurisdiction.&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Document Page Footer */}
            <div className="border-t border-[#E7E5DF] pt-6 mt-8 flex justify-between text-[10px] text-[#78716C] font-sans">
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
      <div className="h-8 bg-white border-t border-[#E7E5DF] px-4 flex items-center justify-between text-[10px] text-[#57534E] flex-shrink-0">
        <span className="flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5 text-[#14532D]" />
          <span>Interactive Document Inspection &amp; Diff Canvas</span>
        </span>
        <span className="font-mono text-[#78716C] truncate max-w-xs">
          {isDiffMode ? "Cross-Document Conflict Mode" : activeDoc}
        </span>
      </div>
    </div>
  );
}
