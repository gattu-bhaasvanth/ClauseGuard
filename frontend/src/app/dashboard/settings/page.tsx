"use client";

import React, { useState, useEffect } from "react";
import { Cpu, CheckCircle2, Server } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { PlaybookRulesChecklist } from "@/components/playbook/PlaybookRulesChecklist";
import { API_BASE, checkBackendHealth } from "@/lib/api";

export default function SettingsPage() {
  const [provider, setProvider] = useState("gemini");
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
          Settings &amp; Audit Playbook
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Configure statutory compliance rules, backend runtime, and LLM provider preferences
        </p>
      </div>

      {/* Statutory RERA & Buyer Protection Playbook */}
      <PlaybookRulesChecklist />

      {/* Compact System & LLM Provider Card */}
      <Card className="p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-zinc-100">
              System &amp; LLM Provider
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 self-start sm:self-auto">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {healthData ? "Online & Synchronized" : "Local Embedded Mode"}
          </span>
        </div>

        {/* Compact System Info Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-surface-subtle border border-surface-border">
            <span className="text-[10px] text-zinc-400 uppercase font-semibold block mb-1">
              Database &amp; Embeddings
            </span>
            <span className="text-zinc-200 font-mono text-[11px]">
              {healthData?.database ? `SQLite (${healthData.database})` : "SQLite"} • FastEmbed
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
              Ingestion &amp; OCR
            </span>
            <span className="text-zinc-200 font-mono text-[11px]">
              PyMuPDF + PaddleOCR
            </span>
          </div>
        </div>

        {/* Compact LLM Provider Selector */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            <span>Active LLM Provider</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {[
              { id: "gemini", name: "Google Gemini 1.5", tag: "Recommended", desc: "Long-context reasoning" },
              { id: "openai", name: "OpenAI GPT-4o", tag: "Supported", desc: "Clause extraction" },
              { id: "anthropic", name: "Anthropic Claude 3.5", tag: "Supported", desc: "Legal-text nuance" },
            ].map((item) => (
              <div
                key={item.id}
                onClick={() => setProvider(item.id)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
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
        </div>
      </Card>
    </div>
  );
}
