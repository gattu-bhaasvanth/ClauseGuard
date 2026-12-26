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
      <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/30 via-surface-card to-surface-subtle border border-emerald-500/20 flex items-center justify-between gap-4">
        <div className="space-y-1 flex-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Sparkles className="w-4 h-4" />
            </span>
            <h2 className="text-sm font-bold text-white tracking-tight">
              Ask AI About Your Contract
            </h2>
          </div>
          <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
            Ask anything about your contract — answers are cited directly from your uploaded documents.
          </p>
        </div>

        {isModal && onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors border border-surface-border shrink-0"
            aria-label="Close modal"
            data-testid="rag-modal-close-btn"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Dark-Mode Query Search Bar */}
      <Card className="p-2 sm:p-3 shadow-md border-surface-border">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask a question about handover dates, penalties, carpet area, or cancellation..."
              className="w-full bg-zinc-900 border border-zinc-700 rounded-lg pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white font-medium placeholder:text-zinc-500 placeholder:font-normal read-only:bg-zinc-900 read-only:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all font-sans shadow-sm"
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
        <div className="mt-3 pt-3 border-t border-surface-border flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <span className="text-[11px] font-semibold text-zinc-400 shrink-0 flex items-center gap-1">
            <HelpCircle className="w-3 h-3 text-zinc-500" />
            Try asking:
          </span>
          {SUGGESTED_QUERIES.map((sq, idx) => (
            <button
              key={idx}
              type="button"
              data-testid={`suggested-query-${idx}`}
              onClick={() => handleSelectSuggestedQuery(sq)}
              disabled={isLoading}
              className="text-[11px] px-2.5 py-1 rounded-full bg-surface-subtle hover:bg-zinc-800 text-zinc-300 hover:text-white border border-surface-border hover:border-emerald-500/40 transition-all whitespace-nowrap cursor-pointer"
            >
              {sq}
            </button>
          ))}
        </div>
      </Card>

      {/* Loading Skeleton */}
      {isLoading && (
        <Card className="p-6 space-y-4 border-emerald-500/30 bg-surface-card/60 animate-pulse">
          <div className="flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-emerald-400 animate-spin" />
            <span className="text-xs font-medium text-emerald-400">
              Searching your uploaded documents for verified answers...
            </span>
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-zinc-800 rounded w-3/4"></div>
            <div className="h-4 bg-zinc-800 rounded w-5/6"></div>
            <div className="h-4 bg-zinc-800 rounded w-2/3"></div>
          </div>
        </Card>
      )}

      {/* Error Message */}
      {error && !isLoading && (
        <Card className="p-4 border-rose-500/30 bg-rose-500/10 text-xs text-rose-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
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
            <Card className="p-6 border-emerald-500/30 bg-gradient-to-b from-surface-card to-surface-card/80 space-y-5 shadow-lg">
              {/* Answer Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-surface-border pb-4">
                <div className="flex items-center gap-2">
                  <Badge variant="emerald" className="gap-1.5 py-1 text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Cited from Your Documents</span>
                  </Badge>
                  <Badge variant="secondary" className="font-mono text-xs">
                    {Math.round(response.confidence * 100)}% Match
                  </Badge>
                </div>
              </div>

              {/* Answer Narrative */}
              <div className="space-y-3 text-sm text-zinc-200 leading-relaxed">
                <div className="prose prose-invert prose-sm max-w-none">
                  {response.answer.split("\n\n").map((paragraph, idx) => {
                    if (paragraph.startsWith("> ")) {
                      return (
                        <blockquote
                          key={idx}
                          className="my-3 pl-4 border-l-2 border-emerald-500 text-zinc-300 italic bg-surface-subtle/50 py-2 pr-3 rounded-r-md"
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
              <div className="space-y-2 pt-2 border-t border-surface-border">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-zinc-400 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-emerald-400" />
                    Document References ({response.citations.length})
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    Click any card to read the exact page excerpt
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {response.citations.map((citation, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleCitationClick(citation)}
                      className="p-3.5 rounded-xl bg-surface-subtle hover:bg-surface-hover/90 border border-surface-border hover:border-emerald-500/60 hover:shadow-subtle-glow hover:-translate-y-0.5 cursor-pointer transition-all duration-200 space-y-2 group shadow-sm"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-emerald-400 group-hover:text-emerald-300 font-mono text-[11px]">
                          {citation.clauseNumber || `Page ${citation.pageNumber}`}
                        </span>
                        <Badge variant="purple" className="text-[10px] px-1.5 py-0">
                          P.{citation.pageNumber}
                        </Badge>
                      </div>

                      <p className="text-xs text-zinc-200 font-medium truncate">
                        {citation.documentName}
                      </p>

                      <p className="text-[11px] text-zinc-400 line-clamp-2 italic font-mono bg-surface-base/60 p-1.5 rounded border border-surface-border/50">
                        &ldquo;{citation.excerpt}&rdquo;
                      </p>

                      <div className="flex items-center justify-between pt-1 text-[10px] text-zinc-500">
                        <span>{Math.round(citation.relevanceScore * 100)}% relevance</span>
                        <span className="text-emerald-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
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
                  className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  {showAllEvidence ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Hide Full Excerpts</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Show Full Excerpts ({response.citations.length})</span>
                    </>
                  )}
                </button>

                {showAllEvidence && (
                  <div className="mt-3 space-y-3 animate-in fade-in-50 duration-200">
                    {response.citations.map((c, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-lg bg-surface-base border border-surface-border text-xs space-y-2"
                      >
                        <div className="flex items-center justify-between text-zinc-300 font-semibold">
                          <span>
                            {i + 1}. {c.documentName} — Page {c.pageNumber} ({c.clauseNumber || "Clause"})
                          </span>
                          <span className="font-mono text-emerald-400 text-[11px]">
                            Match: {Math.round(c.relevanceScore * 100)}%
                          </span>
                        </div>
                        <p className="text-zinc-300 font-mono text-[11px] bg-zinc-900/60 p-2.5 rounded border border-zinc-800 leading-relaxed">
                          {c.excerpt}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {response.disclaimer && (
                <div className="pt-2 border-t border-surface-border/50 text-[11px] text-zinc-500">
                  {response.disclaimer}
                </div>
              )}
            </Card>
          ) : (
            <Card className="p-6 border-amber-500/30 bg-amber-500/5 space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="amber" className="gap-1 py-1 text-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span>Not Mentioned in Uploaded Files</span>
                </Badge>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-bold text-zinc-100">
                  No Matching Clause Found
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed bg-surface-card p-4 rounded-lg border border-amber-500/20">
                  {response.answer}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-surface-subtle border border-surface-border text-xs text-zinc-400 space-y-1">
                <span className="font-semibold text-zinc-300 block">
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
          <Card className="p-4 space-y-2 border-surface-border bg-surface-card/60">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 w-fit">
              <FileText className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-white">Cited from Your Documents</h3>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Every answer includes clickable links to the exact document, page number, and clause so you can verify it yourself.
            </p>
          </Card>

          <Card className="p-4 space-y-2 border-surface-border bg-surface-card/60">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 w-fit">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-white">Zero Guesswork</h3>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Responses are strictly based on your uploaded contracts — if a term is missing, we tell you clearly instead of guessing.
            </p>
          </Card>

          <Card className="p-4 space-y-2 border-surface-border bg-surface-card/60">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 w-fit">
              <Lock className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-white">Private &amp; Local</h3>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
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
