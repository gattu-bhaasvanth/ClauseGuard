import React from "react";
import Link from "next/link";
import { Shield, ArrowRight, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/Button";
import { SeverityBadge } from "@/components/shared/SeverityBadge";
import { StackedBundleTopology3D } from "@/components/motion/StackedBundleTopology3D";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F5] text-[#1C1917]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32 border-b border-[#E7E5DF]">
        {/* Legal drafting blueprint grid with smooth scan beam */}
        <div
          aria-hidden="true"
          className="hero-blueprint-grid pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
        >
          <div className="hero-scan-beam" />
        </div>

        {/* Soft parchment / forest spotlight */}
        <div
          aria-hidden="true"
          className="hero-emerald-spotlight pointer-events-none select-none absolute inset-x-0 -top-24 h-[560px] z-0"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Status Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E7E5DF] shadow-sm text-xs text-[#57534E] mb-6">
            <span className="w-2 h-2 rounded-full bg-[#15803D] animate-pulse" />
            <span className="font-medium text-[#1C1917]">
              Cross-Document Intelligence Platform
            </span>
            <span className="text-[#D6D3CB]">•</span>
            <span className="text-[#14532D] font-semibold">Transaction Copilot Active</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-[#1C1917] max-w-4xl mx-auto leading-[1.08]">
            Understand your property documents{" "}
            <span className="inline-block pb-1 text-[#14532D] underline decoration-[#BBF7D0] decoration-4 underline-offset-[10px]">
              before you sign.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-base sm:text-lg text-[#57534E] max-w-xl mx-auto leading-relaxed">
            ClauseGuard cross-checks agreements, allotment letters, payment schedules, and brochures together to expose hidden risks before you sign.
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/dashboard/transactions/new">
              <Button variant="emerald" size="lg" className="w-full sm:w-auto gap-2">
                <span>Analyze a Transaction</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>

            <Link href="/dashboard/transactions/skyview-a1204">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Explore Demo Bundle
              </Button>
            </Link>
          </div>

          {/* Interactive 3D Multi-Document Cross-Verification Showcase */}
          <div className="mt-16 max-w-6xl mx-auto relative">
            <div
              aria-hidden="true"
              className="pipeline-emerald-spotlight pointer-events-none select-none absolute -inset-x-12 -inset-y-10 z-0"
            />
            <div className="rounded-2xl border border-[#E7E5DF] bg-white/95 backdrop-blur-md p-6 sm:p-8 shadow-paper-deep relative z-10">
              <div className="text-xs uppercase tracking-wider font-semibold text-[#57534E] mb-6 flex items-center justify-between flex-wrap gap-2">
                <span>Multi-Document Cross-Verification Pipeline</span>
                <span className="font-mono text-[#14532D] text-[11px] bg-[#F0FDF4] border border-[#BBF7D0] px-2.5 py-0.5 rounded-full">
                  Unified Transaction Model
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* 1. Interactive 3D Stacked Bundle Topology */}
                <div className="lg:col-span-5">
                  <StackedBundleTopology3D compact />
                </div>

                {/* 2. ClauseGuard Central Engine */}
                <div className="lg:col-span-3 flex flex-col items-center justify-center p-6 rounded-xl bg-[#F9F8F5] border border-[#BBF7D0] shadow-paper">
                  <div className="w-12 h-12 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-center text-[#14532D] mb-3 shadow-sm">
                    <Shield className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-[#1C1917] uppercase tracking-wider">
                    ClauseGuard Engine
                  </span>
                  <span className="text-[11px] text-[#57534E] text-center mt-1 leading-relaxed">
                    Deterministic Discrepancy Matrix &amp; RERA Playbook Scoring
                  </span>
                  <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#14532D] text-white text-[10px] font-mono shadow-sm">
                    <Sparkles className="w-3 h-3" />
                    <span>Cross-Document Alignment</span>
                  </div>
                </div>

                {/* 3. Output Finding Card Preview */}
                <div className="lg:col-span-4 space-y-3">
                  <div className="text-left text-[11px] font-semibold text-[#57534E] uppercase tracking-wider mb-2">
                    Evidence-Backed Finding
                  </div>
                  <div className="p-4 rounded-xl bg-[#FEF2F2]/70 border border-[#FECACA] text-left space-y-2.5 shadow-paper">
                    <div className="flex items-center justify-between gap-2">
                      <SeverityBadge type="POTENTIAL_INCONSISTENCY" size="sm" />
                      <span className="font-mono text-[10px] font-semibold text-[#B91C1C]">
                        110 sq.ft Mismatch
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#1C1917]">
                      Carpet Area Discrepancy Detected
                    </p>
                    <div className="space-y-1.5 text-[11px] bg-white rounded-lg p-2.5 border border-[#E7E5DF]">
                      <div className="flex justify-between text-[#57534E]">
                        <span>Brochure (Pg 4):</span>
                        <span className="font-mono text-[#1C1917] font-medium">1,650 sq.ft</span>
                      </div>
                      <div className="flex justify-between text-[#B91C1C]">
                        <span>Agreement (Cl 4.1):</span>
                        <span className="font-mono font-bold text-[#B91C1C]">1,540 sq.ft</span>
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
      <section id="how-it-works" className="py-24 md:py-28 bg-[#F4F2EC]/55">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase font-semibold text-[#14532D] tracking-wider">
              Step-by-Step Methodology
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1.5">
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
              <div
                key={idx}
                className="relative p-6 rounded-xl bg-white border border-[#E7E5DF] shadow-paper hover:shadow-paper-lift hover:-translate-y-0.5 transition-all duration-200"
              >
                <span className="text-3xl font-black font-mono text-[#D6D3CB] block mb-3">
                  {s.step}
                </span>
                <h3 className="text-sm font-semibold text-[#1C1917] mb-2">
                  {s.title}
                </h3>
                <p className="text-xs text-[#57534E] leading-relaxed">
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
