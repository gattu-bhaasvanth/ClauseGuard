import React from "react";
import Link from "next/link";
import { Shield, ArrowRight, FileText, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { SeverityBadge } from "@/components/shared/SeverityBadge";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32 border-b border-surface-border">
        {/* Architectural blueprint grid with radial edge fade & subtle document scan line */}
        <div
          aria-hidden="true"
          className="hero-blueprint-grid pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
        >
          <div className="hero-scan-beam" />
        </div>

        {/* Ambient emerald spotlight behind hero headline */}
        <div
          aria-hidden="true"
          className="hero-emerald-spotlight pointer-events-none select-none absolute inset-x-0 -top-24 h-[560px] z-0"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Status Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-subtle border border-surface-border text-xs text-zinc-300 mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-medium">
              Cross-Document Intelligence Platform
            </span>
            <span className="text-zinc-500">•</span>
            <span className="text-emerald-400">Transaction Copilot Active</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-[1.1]">
            Understand your property documents{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500">
              before you sign.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-base sm:text-lg text-zinc-400 max-w-xl mx-auto leading-relaxed">
            ClauseGuard cross-checks agreements, allotment letters, payment schedules, and brochures together to expose hidden risks before you sign.
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/dashboard/transactions/new">
              <Button variant="emerald" size="lg" className="w-full sm:w-auto gap-2 shadow-subtle-glow">
                <span>Analyze a Transaction</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>

            <Link href="/dashboard/transactions/skyview-a1204">
              <Button variant="outline" size="lg" className="w-full sm:w-auto text-zinc-300">
                Explore Demo Bundle
              </Button>
            </Link>
          </div>

          {/* VISUAL REPRESENTATION: Multi-Document Ingestion Flow Diagram */}
          <div className="mt-16 max-w-5xl mx-auto relative">
            <div
              aria-hidden="true"
              className="pipeline-emerald-spotlight pointer-events-none select-none absolute -inset-x-12 -inset-y-10 z-0"
            />
            <div className="rounded-2xl border border-surface-border bg-surface/75 backdrop-blur-md p-6 sm:p-8 shadow-2xl relative z-10">
              <div className="text-xs uppercase tracking-wider font-semibold text-zinc-400 mb-6 flex items-center justify-between">
                <span>Multi-Document Cross-Verification Pipeline</span>
                <span className="font-mono text-emerald-400 text-[11px]">
                  Unified Transaction Model
                </span>
              </div>

              {/* Graphic Flow: Documents -> Core Engine -> Cross-Findings */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                {/* 1. Ingested Bundle Documents */}
                <div className="space-y-2.5">
                  <div className="text-left text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Transaction Bundle (4 Files)
                  </div>
                  {[
                    { name: "Project Brochure", meta: "1,450 sq.ft advertised", color: "text-blue-400" },
                    { name: "Signed Allotment Letter", meta: "30 June 2027 delivery", color: "text-purple-400" },
                    { name: "Builder-Buyer Agreement", meta: "1,380 sq.ft legal area", color: "text-amber-400" },
                    { name: "Payment Schedule", meta: "10 milestones, ₹1.42 Cr", color: "text-emerald-400" },
                  ].map((doc, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-lg bg-surface-subtle border border-surface-border text-left flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <FileText className={`w-4 h-4 ${doc.color} flex-shrink-0`} />
                        <span className="font-medium text-zinc-200 truncate">{doc.name}</span>
                      </div>
                      <span className="text-[10px] text-zinc-400 font-mono flex-shrink-0 ml-2">
                        {doc.meta}
                      </span>
                    </div>
                  ))}
                </div>

                {/* 2. ClauseGuard Central Processing Hub */}
                <div className="flex flex-col items-center justify-center p-6 rounded-xl bg-zinc-900 border border-emerald-500/30 shadow-subtle-glow">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mb-3">
                    <Shield className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    ClauseGuard Engine
                  </span>
                  <span className="text-[11px] text-zinc-400 text-center mt-1">
                    Deterministic Discrepancy Matrix & Semantic Verification
                  </span>
                  <div className="mt-3 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-mono">
                    <Sparkles className="w-3 h-3" />
                    <span>Cross-Document Alignment</span>
                  </div>
                </div>

                {/* 3. Output Finding Card Preview */}
                <div className="space-y-3">
                  <div className="text-left text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Evidence-Backed Finding
                  </div>
                  <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-500/40 text-left space-y-2">
                    <div className="flex items-center justify-between">
                      <SeverityBadge type="POTENTIAL_INCONSISTENCY" size="sm" />
                      <span className="font-mono text-[10px] text-purple-400">
                        70 sq.ft Mismatch
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-zinc-100">
                      Carpet Area Discrepancy Detected
                    </p>
                    <div className="space-y-1.5 text-[11px]">
                      <div className="flex justify-between text-zinc-400">
                        <span>Brochure (Pg 4):</span>
                        <span className="font-mono text-zinc-200">1,450 sq.ft</span>
                      </div>
                      <div className="flex justify-between text-purple-300">
                        <span>Agreement (Cl 4.1):</span>
                        <span className="font-mono font-bold text-purple-200">1,380 sq.ft</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works (4-step section) */}
      <section id="how-it-works" className="py-24 md:py-28 bg-surface/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase font-semibold text-emerald-400 tracking-wider">
              Step-by-Step Methodology
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1.5">
              How ClauseGuard Analyzes a Transaction
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Upload Transaction Bundle",
                desc: "Drop all documents for your property deal: BBA, Allotment Letter, Payment Schedule, and Brochure.",
              },
              {
                step: "02",
                title: "Extract & Tag Clauses",
                desc: "High-speed text parsing with OCR fallback segments contracts into distinct numbered articles and legal clauses.",
              },
              {
                step: "03",
                title: "Cross-Document Matrix",
                desc: "The intelligence engine correlates key figures (Area, Price, Timeline) across documents to locate discrepancies.",
              },
              {
                step: "04",
                title: "Evidence-Backed Report",
                desc: "Inspect findings in our split-view workspace. Every risk is linked directly to exact contract page coordinates.",
              },
            ].map((s, idx) => (
              <div key={idx} className="relative p-6 rounded-xl bg-surface border border-surface-border">
                <span className="text-3xl font-black font-mono text-zinc-700 block mb-3">
                  {s.step}
                </span>
                <h3 className="text-sm font-semibold text-zinc-100 mb-2">
                  {s.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
