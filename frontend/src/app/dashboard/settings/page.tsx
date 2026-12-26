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
      <div className="pb-4 border-b border-[#E7E5DF]">
        <h1 className="text-2xl font-bold tracking-tight text-[#1C1917]">
          Settings &amp; Audit Playbook
        </h1>
        <p className="text-xs text-[#57534E] mt-1">
          Configure statutory compliance rules, backend runtime, and LLM provider preferences
        </p>
      </div>

      {/* Statutory RERA & Buyer Protection Playbook */}
      <PlaybookRulesChecklist />

      {/* Compact System & LLM Provider Card */}
      <Card className="p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E7E5DF]">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-[#14532D]" />
            <h2 className="text-sm font-semibold text-[#1C1917]">
              System &amp; LLM Provider
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0] self-start sm:self-auto">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {healthData ? "Online & Synchronized" : "Local Embedded Mode"}
          </span>
        </div>

        {/* Compact System Info Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF]">
            <span className="text-[10px] text-[#78716C] uppercase font-semibold block mb-1">
              Database &amp; Embeddings
            </span>
            <span className="text-[#1C1917] font-mono text-[11px]">
              {healthData?.database ? `SQLite (${healthData.database})` : "SQLite"} • FastEmbed
            </span>
          </div>

          <div className="p-3 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF]">
            <span className="text-[10px] text-[#78716C] uppercase font-semibold block mb-1">
              Active API Endpoint
            </span>
            <span className="text-[#1C1917] font-mono text-[11px] truncate block" title={API_BASE}>
              {API_BASE}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF]">
            <span className="text-[10px] text-[#78716C] uppercase font-semibold block mb-1">
              Ingestion &amp; OCR
            </span>
            <span className="text-[#1C1917] font-mono text-[11px]">
              PyMuPDF + PaddleOCR
            </span>
          </div>
        </div>

        {/* Compact LLM Provider Selector */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#1C1917]">
            <Cpu className="w-3.5 h-3.5 text-[#14532D]" />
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
                    ? "border-[#14532D] bg-[#F0FDF4] text-[#1C1917] shadow-sm"
                    : "border-[#E7E5DF] bg-[#F9F8F5] text-[#57534E] hover:border-[#D6D3CB]"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-[#1C1917]">{item.name}</span>
                  <span className="text-[10px] text-[#14532D] font-mono font-medium">{item.tag}</span>
                </div>
                <p className="text-[11px] text-[#78716C]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
