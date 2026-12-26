"use client";

import React, { useState, useRef } from "react";
import {
  Sparkles,
  Search,
  Send,
  Loader2,
  FileText,
  AlertCircle,
  ShieldCheck,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Lock,
  HelpCircle,
  RefreshCw,
  CheckCircle2,
  X,
} from "lucide-react";
import { RAGQueryResponse, RAGCitation } from "@/types/rag";
import { queryTransactionRAG } from "@/lib/api";
import { SourceEvidenceModal } from "./SourceEvidenceModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface SemanticExplorationWorkspaceProps {
  transactionId: string;
  isModal?: boolean;
  onClose?: () => void;
  autoFocusInput?: boolean;
}

const SUGGESTED_QUERIES = [
  "What is the penalty if the builder delays handover?",
  "What is the interest rate on delayed installment payment?",
  "What variation in carpet area is allowed without price adjustment?",
  "What is the earnest money forfeiture on buyer cancellation?",
  "Are there provisions for builder unilateral specification changes?",
];

export function SemanticExplorationWorkspace({
  transactionId,
  isModal = false,
  onClose,
  autoFocusInput = false,
}: SemanticExplorationWorkspaceProps) {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<RAGQueryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedCitation, setSelectedCitation] = useState<RAGCitation | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showAllEvidence, setShowAllEvidence] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = async (questionToAsk?: string) => {
    const textToQuery = typeof questionToAsk === "string" ? questionToAsk : query;
    const q = textToQuery.trim();
    if (!q || isLoading) return;

    setQuery(textToQuery);
    if (inputRef.current) {
      inputRef.current.value = textToQuery;
    }
    setIsLoading(true);
    setError(null);

    try {
      const data = await queryTransactionRAG(transactionId, q, 5);
      setResponse(data);
    } catch (err: any) {
      setError(err?.message || "Could not find an answer in your uploaded documents.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSuggestedQuery = (suggestedText: string) => {
    setQuery(suggestedText);
    if (inputRef.current) {
      inputRef.current.value = suggestedText;
    }
    handleSearch(suggestedText);
  };

  const handleCitationClick = (citation: RAGCitation) => {
    setSelectedCitation(citation);
    setIsModalOpen(true);
  };

  return (
    <div
      id="ask-clauseguard-workspace"
      data-testid={isModal ? "rag-workspace-modal" : "rag-workspace"}
      className="space-y-6"
    >
      {/* Top Plain-English Banner */}
      <div className="p-4 rounded-xl bg-white border border-[#E7E5DF] shadow-paper flex items-center justify-between gap-4">
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-md bg-[#F0FDF4] text-[#14532D] border border-[#BBF7D0]">
              <Sparkles className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-bold text-[#1C1917] tracking-tight">
              Ask AI About Your Contract
            </h2>
          </div>
          <p className="text-xs text-[#57534E] max-w-2xl leading-relaxed">
            Ask anything about your contract — answers are cited directly from your uploaded documents.
          </p>
        </div>

        {isModal && onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#57534E] hover:text-[#1C1917] hover:bg-[#F4F2EC] transition-colors border border-[#E7E5DF] shrink-0"
            aria-label="Close modal"
            data-testid="rag-modal-close-btn"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Warm Legal Paper High-Contrast Query Bar */}
      <Card className="p-2.5 sm:p-3.5 shadow-paper border-[#E7E5DF]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask a question about handover dates, penalties, carpet area, or cancellation..."
              className="w-full bg-white border border-[#E7E5DF] rounded-lg pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[#1C1917] font-medium placeholder:text-[#78716C] placeholder:font-normal read-only:bg-[#F9F8F5] read-only:text-[#1C1917] focus:outline-none focus:border-[#14532D] focus:ring-1 focus:ring-[#14532D] transition-all font-sans shadow-sm"
              readOnly={isLoading}
              autoFocus={autoFocusInput}
              data-testid="rag-query-input"
            />
          </div>
          <Button
            type="submit"
            variant="emerald"
            size="md"
            disabled={!query.trim() || isLoading}
            className="gap-2 text-xs sm:text-sm shrink-0 px-4"
            data-testid="rag-submit-btn"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="hidden sm:inline">Searching...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Ask ClauseGuard</span>
              </>
            )}
          </Button>
        </form>

        {/* Suggested Queries Chips */}
        <div className="mt-3 pt-3 border-t border-[#E7E5DF] flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-semibold text-[#57534E] shrink-0 flex items-center gap-1">
            <HelpCircle className="w-3 h-3 text-[#78716C]" />
            Try asking:
          </span>
          {SUGGESTED_QUERIES.map((sq, idx) => (
            <button
              key={idx}
              type="button"
              data-testid={`suggested-query-${idx}`}
              onClick={() => handleSelectSuggestedQuery(sq)}
              disabled={isLoading}
              className="text-[11px] px-2.5 py-1 rounded-full bg-[#F9F8F5] hover:bg-[#F0FDF4] text-[#57534E] hover:text-[#14532D] border border-[#E7E5DF] hover:border-[#BBF7D0] transition-all whitespace-nowrap cursor-pointer"
            >
              {sq}
            </button>
          ))}
        </div>
      </Card>

      {/* Loading Skeleton */}
      {isLoading && (
        <Card className="p-6 space-y-4 border-[#BBF7D0] bg-white animate-pulse">
          <div className="flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-[#14532D] animate-spin" />
            <span className="text-xs font-semibold text-[#14532D]">
              Searching your uploaded documents for verified answers...
            </span>
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-[#F4F2EC] rounded w-3/4"></div>
            <div className="h-4 bg-[#F4F2EC] rounded w-5/6"></div>
            <div className="h-4 bg-[#F4F2EC] rounded w-2/3"></div>
          </div>
        </Card>
      )}

      {/* Error Message */}
      {error && !isLoading && (
        <Card className="p-4 border-[#FECACA] bg-[#FEF2F2] text-xs text-[#B91C1C] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#B91C1C] shrink-0" />
            <span>{error}</span>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => handleSearch()}
            className="text-[11px] gap-1 shrink-0"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Retry</span>
          </Button>
        </Card>
      )}

      {/* Results View */}
      {response && !isLoading && (
        <div className="space-y-5 animate-in fade-in-50 duration-300">
          {response.grounded && response.status === "GROUNDED" ? (
            <Card className="p-6 border-[#BBF7D0] bg-white space-y-5 shadow-paper-lift">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E5DF] pb-4">
                <div className="flex items-center gap-2">
                  <Badge variant="emerald" className="gap-1.5 py-1 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                    <span>Cited from Your Documents</span>
                  </Badge>
                  <Badge variant="secondary" className="font-mono text-xs">
                    {Math.round(response.confidence * 100)}% Match
                  </Badge>
                </div>
              </div>

              {/* Answer Narrative */}
              <div className="space-y-3 text-sm text-[#1C1917] leading-relaxed">
                <div className="max-w-none">
                  {response.answer.split("\n\n").map((paragraph, idx) => {
                    if (paragraph.startsWith("> ")) {
                      return (
                        <blockquote
                          key={idx}
                          className="my-3 pl-4 border-l-2 border-[#14532D] text-[#57534E] italic bg-[#F9F8F5] py-2 pr-3 rounded-r-md"
                        >
                          {paragraph.replace(/^> /, "").replace(/"/g, "")}
                        </blockquote>
                      );
                    }
                    return (
                      <p key={idx} className="my-1.5">
                        {paragraph}
                      </p>
                    );
                  })}
                </div>
              </div>

              {/* Citation Chips */}
              <div className="space-y-2 pt-2 border-t border-[#E7E5DF]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-[#57534E] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#14532D]" />
                    Document References ({response.citations.length})
                  </span>
                  <span className="text-[10px] text-[#78716C]">
                    Click any card to read the exact page excerpt
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {response.citations.map((citation, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleCitationClick(citation)}
                      className="p-3.5 rounded-xl bg-[#F9F8F5] hover:bg-[#F0FDF4]/60 border border-[#E7E5DF] hover:border-[#BBF7D0] hover:shadow-paper hover:-translate-y-0.5 cursor-pointer transition-all duration-200 space-y-2 group"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#14532D] font-mono text-[11px]">
                          {citation.clauseNumber || `Page ${citation.pageNumber}`}
                        </span>
                        <Badge variant="purple" className="text-[10px] px-1.5 py-0">
                          P.{citation.pageNumber}
                        </Badge>
                      </div>

                      <p className="text-xs text-[#1C1917] font-medium truncate">
                        {citation.documentName}
                      </p>

                      <p className="text-[11px] text-[#57534E] line-clamp-2 italic font-mono bg-white p-1.5 rounded border border-[#E7E5DF]">
                        &ldquo;{citation.excerpt}&rdquo;
                      </p>

                      <div className="flex items-center justify-between pt-1 text-[10px] text-[#78716C]">
                        <span>{Math.round(citation.relevanceScore * 100)}% relevance</span>
                        <span className="text-[#14532D] font-semibold group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                          Inspect <ExternalLink className="w-2.5 h-2.5" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Expandable Excerpts */}
              <div className="pt-2">
                <button
                  onClick={() => setShowAllEvidence(!showAllEvidence)}
                  className="flex items-center gap-1.5 text-xs text-[#57534E] hover:text-[#1C1917] transition-colors font-medium"
                >
                  {showAllEvidence ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5 text-[#14532D]" />
                      <span>Hide Full Excerpts</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5 text-[#14532D]" />
                      <span>Show Full Excerpts ({response.citations.length})</span>
                    </>
                  )}
                </button>

                {showAllEvidence && (
                  <div className="mt-3 space-y-3 animate-in fade-in-50 duration-200">
                    {response.citations.map((c, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF] text-xs space-y-2"
                      >
                        <div className="flex items-center justify-between text-[#1C1917] font-semibold">
                          <span>
                            {i + 1}. {c.documentName} — Page {c.pageNumber} ({c.clauseNumber || "Clause"})
                          </span>
                          <span className="font-mono text-[#15803D] text-[11px]">
                            Match: {Math.round(c.relevanceScore * 100)}%
                          </span>
                        </div>
                        <p className="text-[#57534E] font-mono text-[11px] bg-white p-2.5 rounded border border-[#E7E5DF] leading-relaxed">
                          {c.excerpt}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {response.disclaimer && (
                <div className="pt-2 border-t border-[#E7E5DF] text-[11px] text-[#78716C]">
                  {response.disclaimer}
                </div>
              )}
            </Card>
          ) : (
            <Card className="p-6 border-[#FDE68A] bg-[#FFFBEB] space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="amber" className="gap-1 py-1 text-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#B45309]" />
                  <span>Not Mentioned in Uploaded Files</span>
                </Badge>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-bold text-[#1C1917]">
                  No Matching Clause Found
                </h3>
                <p className="text-xs text-[#1C1917] leading-relaxed bg-white p-4 rounded-lg border border-[#FDE68A]">
                  {response.answer}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-white border border-[#E7E5DF] text-xs text-[#57534E] space-y-1">
                <span className="font-semibold text-[#1C1917] block">
                  Why no answer was guessed
                </span>
                <p className="text-[11px] leading-relaxed">
                  ClauseGuard only answers using clauses present in your uploaded files. If a detail is missing, we recommend requesting that addendum directly from the builder.
                </p>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Initial State: 3 Plain-English Trust Points */}
      {!response && !isLoading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <Card className="p-4 space-y-2">
            <div className="p-2 rounded-lg bg-[#F0FDF4] text-[#14532D] border border-[#BBF7D0] w-fit">
              <FileText className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-[#1C1917]">Cited from Your Documents</h3>
            <p className="text-[11px] text-[#57534E] leading-relaxed">
              Every answer includes clickable links to the exact document, page number, and clause so you can verify it yourself.
            </p>
          </Card>

          <Card className="p-4 space-y-2">
            <div className="p-2 rounded-lg bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE] w-fit">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-[#1C1917]">Zero Guesswork</h3>
            <p className="text-[11px] text-[#57534E] leading-relaxed">
              Responses are strictly based on your uploaded contracts — if a term is missing, we tell you clearly instead of guessing.
            </p>
          </Card>

          <Card className="p-4 space-y-2">
            <div className="p-2 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] w-fit">
              <Lock className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-[#1C1917]">Private &amp; Local</h3>
            <p className="text-[11px] text-[#57534E] leading-relaxed">
              Your documents are indexed privately in your workspace without sharing your contract data publicly.
            </p>
          </Card>
        </div>
      )}

      {/* Citation Inspector Modal */}
      <SourceEvidenceModal
        citation={selectedCitation}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        transactionId={transactionId}
      />
    </div>
  );
}
