"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { API_BASE } from "@/lib/api";
import { toggleCommandPalette, useCommandPalette } from "@/lib/commandPaletteStore";
import { usePlaybook } from "@/lib/playbookStore";
import { showToast } from "@/lib/toastStore";
import {
  Search,
  Sparkles,
  FileText,
  FileCode,
  Shield,
  Layers,
  BarChart3,
  ExternalLink,
  Bot,
  Building,
  CheckCircle2,
  X,
  Sliders,
  Scale,
  Download,
  AlertTriangle,
} from "lucide-react";

export interface PaletteItem {
  id: string;
  title: string;
  subtitle: string;
  category: "Actions" | "Transactions" | "Documents" | "Statutory";
  icon: React.ReactNode;
  badge?: string;
  shortcut?: string;
  onSelect: () => void;
}

export function CommandPalette() {
  const { isOpen, close, initialQuery } = useCommandPalette();
  const { setAllRules, rules } = usePlaybook();
  const router = useRouter();
  const pathname = usePathname();

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Sync initial query when opened
  useEffect(() => {
    if (isOpen) {
      setQuery(initialQuery || "");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen, initialQuery]);

  // Global Cmd+K / Ctrl+K keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleCommandPalette();
      }
      if (e.key === "Escape" && isOpen) {
        close();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, close]);

  const activeTxId = useMemo(() => {
    const match = pathname?.match(/^\/dashboard\/transactions\/([^/]+)/);
    if (match && match[1] && match[1] !== "new") {
      return match[1];
    }
    return "skyview-a1204";
  }, [pathname]);

  const isOnTxDetail = Boolean(
    pathname && /^\/dashboard\/transactions\/[^/]+$/.test(pathname) && !pathname.endsWith("/new")
  );

  const allItems: PaletteItem[] = useMemo(() => {
    const isStrictActive = rules.every((r) => r.enabled);

    return [
      // Quick Actions
      {
        id: "act-demand-dossier",
        title: "Generate Developer Demand Dossier",
        subtitle: "Automated legal notice compiling all High risks & RERA citations",
        category: "Actions",
        icon: <Scale className="w-4 h-4 text-emerald-400" />,
        badge: "Negotiation",
        shortcut: "↵",
        onSelect: () => {
          close();
          if (isOnTxDetail) {
            window.dispatchEvent(new CustomEvent("open-negotiation-dossier"));
          } else {
            router.push(`/dashboard/transactions/${activeTxId}?open=dossier`);
          }
          showToast({
            title: "Negotiation Dossier Opened",
            message: "Compiling High risks and RERA citations into formal demand...",
            type: "success",
          });
        },
      },
      {
        id: "act-redline-studio",
        title: "Open AI Redline & Counter-Draft Studio",
        subtitle: "Deep document viewer with synchronized clause diffs & 3 negotiation postures",
        category: "Actions",
        icon: <FileCode className="w-4 h-4 text-emerald-400" />,
        badge: "Studio",
        onSelect: () => {
          close();
          router.push("/dashboard/transactions/skyview-a1204/analysis");
          showToast({
            title: "Navigating to Legal Redlining Studio",
            message: "Loading SkyView A-1204 document bundle diffs...",
            type: "info",
          });
        },
      },
      {
        id: "act-delay-simulator",
        title: "Simulate Delay & Financial Exposure",
        subtitle: "Real-time dual sliders for delay months (0-36) and property consideration",
        category: "Actions",
        icon: <Sliders className="w-4 h-4 text-amber-400" />,
        badge: "Simulator",
        onSelect: () => {
          close();
          router.push("/dashboard/transactions/skyview-a1204");
          setTimeout(() => {
            const el = document.getElementById("delay-exposure-simulator");
            if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 300);
          showToast({
            title: "Exposure Simulator",
            message: "Jumped to Interactive Financial Exposure Simulator",
            type: "info",
          });
        },
      },
      {
        id: "act-toggle-rera-strict",
        title: isStrictActive ? "Relax RERA Protection Rules" : "Enable Strict RERA Buyer Protection",
        subtitle: isStrictActive
          ? "Currently in Strict Mode (all 5 statutory protections enforced)"
          : "Turn on 10% forfeiture cap, mutual interest parity, & escrow checks",
        category: "Actions",
        icon: <Shield className="w-4 h-4 text-blue-400" />,
        badge: isStrictActive ? "Strict Active" : "Playbook",
        onSelect: () => {
          close();
          setAllRules(!isStrictActive);
          showToast({
            title: !isStrictActive ? "Strict RERA Mode Enabled" : "Playbook Rules Relaxed",
            message: !isStrictActive
              ? "All 5 statutory buyer protections enforced globally."
              : "Standard transaction baseline restored.",
            type: "success",
          });
        },
      },
      {
        id: "act-cross-doc-audit",
        title: "Run Cross-Document Discrepancy Audit",
        subtitle: "Inspect side-by-side conflicts across Agreement, Brochure, & Allotment Letter",
        category: "Actions",
        icon: <Layers className="w-4 h-4 text-purple-400" />,
        badge: "Audit",
        onSelect: () => {
          close();
          router.push("/dashboard/transactions/skyview-a1204/analysis");
          showToast({
            title: "Cross-Document Conflict Audit",
            message: "Inspecting 4 multi-document discrepancies...",
            type: "info",
          });
        },
      },
      {
        id: "act-download-brief-pdf",
        title: "Download Executive Brief PDF",
        subtitle: "7-section evidence-backed executive transaction summary",
        category: "Actions",
        icon: <Download className="w-4 h-4 text-emerald-400" />,
        badge: "PDF Export",
        onSelect: () => {
          close();
          window.open(`${API_BASE}/transactions/${activeTxId}/copilot/brief/pdf`, "_blank");
          showToast({
            title: "Exporting Executive Brief",
            message: "Generating high-fidelity PDF transaction brief...",
            type: "success",
          });
        },
      },
      {
        id: "act-open-copilot",
        title: "Ask Transaction Copilot",
        subtitle: "100% grounded AI copilot for contractual questions & citations",
        category: "Actions",
        icon: <Bot className="w-4 h-4 text-teal-400" />,
        badge: "Copilot",
        onSelect: () => {
          close();
          if (isOnTxDetail) {
            window.dispatchEvent(new CustomEvent("open-copilot-drawer"));
          } else {
            router.push(`/dashboard/transactions/${activeTxId}?open=copilot`);
          }
        },
      },
      {
        id: "act-ml-diagnostics",
        title: "Open ML Diagnostics Hub & Benchmarks",
        subtitle: "Model comparison, F1 score benchmarks, and live classification sandbox",
        category: "Actions",
        icon: <BarChart3 className="w-4 h-4 text-cyan-400" />,
        badge: "Settings",
        onSelect: () => {
          close();
          router.push("/dashboard/settings");
          showToast({
            title: "ML Diagnostics Hub",
            message: "Viewing hybrid model evaluation and benchmarks",
            type: "info",
          });
        },
      },
      {
        id: "act-new-transaction",
        title: "Upload New Transaction Bundle",
        subtitle: "Ingest and analyze a new Builder-Buyer agreement bundle",
        category: "Actions",
        icon: <FileText className="w-4 h-4 text-emerald-400" />,
        badge: "New",
        onSelect: () => {
          close();
          router.push("/dashboard/transactions/new");
        },
      },

      // Transactions
      {
        id: "tx-skyview",
        title: "SkyView Tower B — Unit A-1204",
        subtitle: "Bangalore Luxury 3BHK • ₹1.45 Cr • High Risk (Score: 74)",
        category: "Transactions",
        icon: <Building className="w-4 h-4 text-emerald-400" />,
        badge: "Active Bundle",
        onSelect: () => {
          close();
          router.push("/dashboard/transactions/skyview-a1204");
        },
      },
      {
        id: "tx-harbor-crest",
        title: "Harbor Crest Residences — Unit 802",
        subtitle: "Mumbai Coastal Promenade • ₹2.85 Cr • Moderate Risk (Score: 82)",
        category: "Transactions",
        icon: <Building className="w-4 h-4 text-zinc-400" />,
        badge: "Verified Bundle",
        onSelect: () => {
          close();
          router.push("/dashboard/transactions/harbor-crest-802");
        },
      },
      {
        id: "tx-greenfield",
        title: "Greenfield Heights — Unit C-401",
        subtitle: "Gurgaon Golf Course Ext • ₹1.15 Cr • Safe Baseline (Score: 91)",
        category: "Transactions",
        icon: <Building className="w-4 h-4 text-zinc-400" />,
        badge: "Complete",
        onSelect: () => {
          close();
          router.push("/dashboard/transactions/greenfield-c401");
        },
      },

      // Documents in Active Bundle
      {
        id: "doc-agreement-sale",
        title: "Agreement for Sale (Builder-Buyer Contract)",
        subtitle: "38 Clauses • Primary executed legal instrument with delay & penalty clauses",
        category: "Documents",
        icon: <FileText className="w-4 h-4 text-rose-400" />,
        badge: "4 High Risks",
        onSelect: () => {
          close();
          router.push("/dashboard/transactions/skyview-a1204/analysis");
        },
      },
      {
        id: "doc-allotment-letter",
        title: "Allotment Letter & Booking Confirmation",
        subtitle: "8 Pages • Contains conflicting possession date of Oct 2026",
        category: "Documents",
        icon: <FileText className="w-4 h-4 text-amber-400" />,
        badge: "Conflict",
        onSelect: () => {
          close();
          router.push("/dashboard/transactions/skyview-a1204/analysis");
        },
      },
      {
        id: "doc-brochure",
        title: "Project Marketing Brochure & Amenities",
        subtitle: "14 Pages • Promises 1,420 sq.ft carpet vs 1,210 sq.ft actual certificate",
        category: "Documents",
        icon: <FileText className="w-4 h-4 text-blue-400" />,
        badge: "Discrepancy",
        onSelect: () => {
          close();
          router.push("/dashboard/transactions/skyview-a1204/analysis");
        },
      },
      {
        id: "doc-rera-cert",
        title: "RERA Registration Certificate",
        subtitle: "PRM/KA/RERA/1251/310/PR/171015/000451 • Statutory baseline",
        category: "Documents",
        icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
        badge: "Statutory",
        onSelect: () => {
          close();
          router.push("/dashboard/transactions/skyview-a1204/analysis");
        },
      },

      // Statutory Benchmarks
      {
        id: "stat-sec18",
        title: "RERA Section 18: Possession Delay Compensation",
        subtitle: "Mandates developer pay interest at SBI MCLR + 2% for every month of delayed handover",
        category: "Statutory",
        icon: <Scale className="w-4 h-4 text-emerald-400" />,
        badge: "Sec 18",
        onSelect: () => {
          close();
          router.push("/dashboard/transactions/skyview-a1204#simulator");
        },
      },
      {
        id: "stat-sec13",
        title: "RERA Section 13(1): Earnest Money Forfeiture Cap",
        subtitle: "Developer cannot accept or forfeit more than 10% of total consideration as deposit",
        category: "Statutory",
        icon: <Scale className="w-4 h-4 text-emerald-400" />,
        badge: "Sec 13(1)",
        onSelect: () => {
          close();
          router.push("/dashboard/settings");
        },
      },
      {
        id: "stat-sec14",
        title: "RERA Section 14(2): 2/3 Allottee Consent Rule",
        subtitle: "Strict ban on layout or amenity alterations without 2/3 written buyer consent",
        category: "Statutory",
        icon: <Scale className="w-4 h-4 text-emerald-400" />,
        badge: "Sec 14(2)",
        onSelect: () => {
          close();
          router.push("/dashboard/settings");
        },
      },
    ];
  }, [activeTxId, close, isOnTxDetail, router, rules, setAllRules]);

  // Filter items based on query
  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;

    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.badge && item.badge.toLowerCase().includes(q))
    );
  }, [allItems, query]);

  // Handle keyboard arrow navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev <= 0 ? Math.max(0, filteredItems.length - 1) : prev - 1
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredItems[selectedIndex]) {
        filteredItems[selectedIndex].onSelect();
      }
    }
  };

  // Ensure selected index is in view
  useEffect(() => {
    if (listRef.current) {
      const selectedEl = listRef.current.querySelector(
        `[data-index="${selectedIndex}"]`
      ) as HTMLElement | null;
      if (selectedEl) {
        selectedEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-label="Command & Search Palette"
      onClick={close}
    >
      <div
        className="w-full max-w-2xl bg-[#0c1017] border border-zinc-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-800 bg-[#10141e]">
          <Search className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a command, jump to document, or search RERA rules..."
            className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
            aria-autocomplete="list"
          />
          {query ? (
            <button
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="p-1 rounded text-zinc-500 hover:text-zinc-300"
              aria-label="Clear query"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <kbd className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-800/80 text-zinc-400 border border-zinc-700">
              ESC
            </kbd>
          )}
        </div>

        {/* Results List */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-2 divide-y divide-zinc-800/40">
          {filteredItems.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto mb-2 opacity-80" />
              <div className="text-sm font-semibold text-zinc-300">
                No matching commands found
              </div>
              <p className="text-xs text-zinc-500 mt-1">
                Try searching for &quot;Demand Dossier&quot;, &quot;RERA&quot;, &quot;Delay&quot;, or &quot;Agreement&quot;.
              </p>
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  data-index={idx}
                  onClick={item.onSelect}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${
                    isSelected
                      ? "bg-emerald-500/10 border-l-2 border-emerald-400 text-zinc-100"
                      : "text-zinc-300 hover:bg-zinc-800/50"
                  }`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2 rounded-lg border flex-shrink-0 ${
                        isSelected
                          ? "bg-emerald-500/20 border-emerald-500/30"
                          : "bg-zinc-800/60 border-zinc-700/60"
                      }`}
                    >
                      {item.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-zinc-100 truncate">
                          {item.title}
                        </span>
                        {item.badge && (
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                    <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
                      {item.category}
                    </span>
                    {isSelected && (
                      <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-emerald-400 border border-emerald-500/30">
                        ↵
                      </kbd>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Palette Bar */}
        <div className="px-4 py-2.5 border-t border-zinc-800 bg-[#0a0d14] flex items-center justify-between text-[11px] text-zinc-500">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700 font-mono text-[10px]">
                ↑↓
              </kbd>{" "}
              Navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700 font-mono text-[10px]">
                ↵
              </kbd>{" "}
              Select
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700 font-mono text-[10px]">
                ESC
              </kbd>{" "}
              Close
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-400 font-mono text-[10px]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>ClauseGuard Command Center</span>
          </div>
        </div>
      </div>
    </div>
  );
}
