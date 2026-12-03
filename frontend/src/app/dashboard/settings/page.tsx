"use client";

import React, { useState, useEffect } from "react";
import { Settings, Shield, Sliders, Database, Cpu, CheckCircle2, Server, Globe } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ModelDiagnosticsHub } from "@/components/intelligence/ModelDiagnosticsHub";
import { PlaybookRulesChecklist } from "@/components/playbook/PlaybookRulesChecklist";
import { checkBackendHealth } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export default function SettingsPage() {
  const [provider, setProvider] = useState("gemini");
  const [ocrEngine, setOcrEngine] = useState("paddleocr");
  const [healthData, setHealthData] = useState<any>(null);

  useEffect(() => {
    checkBackendHealth()
      .then((res) => {
        if (res.online && res.data) setHealthData(res.data);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-4 border-b border-surface-border">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          System & Engine Configuration
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Frontend preferences, live backend runtime telemetry, and AI/OCR provider integrations
        </p>
      </div>

      {/* Live Backend Telemetry Strip */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-zinc-100">
              Active Backend Runtime Status
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {healthData ? "Online & Synchronized" : "Local Embedded Mode"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-surface-subtle border border-surface-border">
            <span className="text-[10px] text-zinc-400 uppercase font-semibold block mb-1">
              Database Engine
            </span>
            <span className="text-zinc-200 font-mono text-[11px]">
              {healthData?.database ? `SQLite (${healthData.database})` : "SQLite (aiosqlite persistent)"}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-surface-subtle border border-surface-border">
            <span className="text-[10px] text-zinc-400 uppercase font-semibold block mb-1">
              Active API Endpoint
            </span>
            <span className="text-zinc-200 font-mono text-[11px] truncate block" title={API_BASE}>
              {API_BASE}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-surface-subtle border border-surface-border">
            <span className="text-[10px] text-zinc-400 uppercase font-semibold block mb-1">
              Vector Ingestion
            </span>
            <span className="text-zinc-200 font-mono text-[11px]">
              FastEmbed 384-dim (Local CPU)
            </span>
          </div>
        </div>
      </Card>

      {/* LLM Provider Configuration Preview */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-surface-border">
          <Cpu className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-zinc-100">
            LLM Provider Layer (Phase 2 & 8)
          </h2>
        </div>

        <p className="text-xs text-zinc-400 leading-relaxed">
          ClauseGuard utilizes a modular provider architecture allowing you to swap model backends seamlessly.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {[
            { id: "gemini", name: "Google Gemini 1.5", tag: "Recommended", desc: "Long-context document reasoning" },
            { id: "openai", name: "OpenAI GPT-4o", tag: "Supported", desc: "General clause extraction" },
            { id: "anthropic", name: "Anthropic Claude 3.5", tag: "Supported", desc: "High legal-text nuance" },
          ].map((item) => (
            <div
              key={item.id}
              onClick={() => setProvider(item.id)}
              className={`p-3.5 rounded-lg border cursor-pointer transition-all ${
                provider === item.id
                  ? "border-emerald-500 bg-emerald-500/10 text-white shadow-sm"
                  : "border-surface-border bg-surface-subtle text-zinc-400 hover:border-zinc-700"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-zinc-200">{item.name}</span>
                <span className="text-[10px] text-emerald-400 font-mono">{item.tag}</span>
              </div>
              <p className="text-[11px] text-zinc-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* OCR Engine Settings Preview */}
      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-surface-border">
          <Sliders className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-zinc-100">
            Document Ingestion & OCR Fallback (Phase 3)
          </h2>
        </div>

        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between p-3 rounded-lg bg-surface-subtle border border-surface-border">
            <div>
              <span className="font-medium text-zinc-200 block">
                Primary Extraction: PyMuPDF (fitz)
              </span>
              <span className="text-[11px] text-zinc-500">
                Direct character extraction with exact bounding boxes for digital PDFs
              </span>
            </div>
            <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">
              Active
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-surface-subtle border border-surface-border">
            <div>
              <span className="font-medium text-zinc-200 block">
                OCR Fallback Engine: PaddleOCR
              </span>
              <span className="text-[11px] text-zinc-500">
                Triggered automatically on scanned pages or stamped legal paper
              </span>
            </div>
            <span className="text-[10px] bg-zinc-800 text-zinc-300 border border-zinc-700 px-2 py-0.5 rounded font-mono">
              Configured
            </span>
          </div>
        </div>
      </Card>

      {/* Custom Statutory RERA & Buyer Protection Playbook Engine (Phase 3) */}
      <PlaybookRulesChecklist />

      {/* Model Intelligence & Diagnostics Hub (Phase 9) */}
      <ModelDiagnosticsHub />
    </div>
  );
}
