"use client";

import React from "react";
import Link from "next/link";
import { Search, Plus, Menu } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { openCommandPalette } from "@/lib/commandPaletteStore";

interface DashboardHeaderProps {
  onMenuToggle?: () => void;
  title?: string;
  subtitle?: string;
}

export function DashboardHeader({
  onMenuToggle,
  title,
  subtitle,
}: DashboardHeaderProps) {
  return (
    <header className="h-16 border-b border-surface-border bg-surface/50 backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        {onMenuToggle && (
          <button
            onClick={onMenuToggle}
            className="md:hidden p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-surface-subtle"
            aria-label="Toggle navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div>
          {title ? (
            <div className="flex flex-col">
              <h1 className="text-sm font-semibold text-zinc-100 leading-tight">
                {title}
              </h1>
              {subtitle && (
                <span className="text-[11px] text-zinc-400">{subtitle}</span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openCommandPalette()}
                data-testid="header-command-palette-trigger"
                className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-md bg-surface-subtle hover:bg-zinc-800 border border-surface-border text-xs text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer group"
                aria-label="Open command and search palette"
              >
                <Search className="w-3.5 h-3.5 text-zinc-400 group-hover:text-emerald-400 transition-colors" />
                <span>Search transactions, documents, or clauses...</span>
                <kbd className="text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded border border-zinc-700 font-mono group-hover:border-emerald-500/40 group-hover:text-emerald-300">
                  ⌘K
                </kbd>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Mobile/Compact Search Trigger */}
        <button
          type="button"
          onClick={() => openCommandPalette()}
          className="sm:hidden p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-surface-subtle transition-colors"
          aria-label="Quick search and commands"
          title="Command Palette (⌘K)"
        >
          <Search className="w-4 h-4" />
        </button>

        <Link href="/dashboard/transactions/new">
          <Button variant="emerald" size="sm" className="hidden sm:flex gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            <span>New Transaction</span>
          </Button>
        </Link>
      </div>
    </header>
  );
}
