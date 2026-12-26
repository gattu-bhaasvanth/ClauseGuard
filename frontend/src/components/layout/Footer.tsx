import React from "react";
import Link from "next/link";
import { Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-surface-border bg-surface/40 text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 text-xs">
          {/* Brand */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-6 h-6 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Shield className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-white tracking-tight">ClauseGuard</span>
          </div>

          {/* Essential Navigation Links */}
          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-400">
            <Link href="/dashboard" className="hover:text-zinc-100 transition-colors">
              Dashboard
            </Link>
            <Link href="/dashboard/transactions/new" className="hover:text-zinc-100 transition-colors">
              New Transaction
            </Link>
            <Link href="/dashboard/transactions/skyview-a1204" className="hover:text-zinc-100 transition-colors">
              Live Demo
            </Link>
            <Link href="/dashboard/transactions/skyview-a1204/analysis" className="hover:text-zinc-100 transition-colors">
              Split Viewer
            </Link>
          </nav>

          {/* Subtle Legal Disclaimer & Copyright */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-[11px] text-zinc-500">
            <span>Informational analysis only — not legal advice.</span>
            <span className="hidden sm:inline text-zinc-700">&bull;</span>
            <span>&copy; {new Date().getFullYear()} ClauseGuard</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
