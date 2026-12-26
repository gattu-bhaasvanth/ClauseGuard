"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  FileSpreadsheet,
  Settings,
  Shield,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  className?: string;
  onClose?: () => void;
}

const NAV_ITEMS = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    name: "Documents",
    href: "/dashboard/documents",
    icon: FileText,
    exact: true,
  },
  {
    name: "Reports",
    href: "/dashboard/reports",
    icon: FileSpreadsheet,
    exact: true,
  },
  {
    name: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    exact: true,
  },
];

export function Sidebar({ className, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "w-64 flex-shrink-0 flex flex-col justify-between border-r border-surface-border bg-surface text-zinc-300 min-h-screen",
        className
      )}
    >
      {/* Top Brand Header */}
      <div>
        <div className="h-16 flex items-center justify-between px-5 border-b border-surface-border">
          <Link
            href="/"
            className="flex items-center gap-2.5 group"
            onClick={onClose}
          >
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:border-emerald-500/60 transition-colors">
              <Shield className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-white leading-none">
                ClauseGuard
              </span>
              <span className="text-[10px] text-zinc-400 font-mono mt-0.5">
                Transaction Intel
              </span>
            </div>
          </Link>
        </div>

        {/* Primary Navigation Links */}
        <nav className="px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all group",
                  isActive
                    ? "bg-zinc-800 text-white font-semibold shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-surface-subtle"
                )}
              >
                <Icon
                  className={cn(
                    "w-4 h-4 transition-colors",
                    isActive
                      ? "text-emerald-400"
                      : "text-zinc-500 group-hover:text-zinc-300"
                  )}
                />
                <span className="flex-1">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Exit Link */}
      <div className="p-3 border-t border-surface-border">
        <Link
          href="/"
          className="flex items-center justify-between px-3 py-1.5 text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors rounded-lg hover:bg-surface-subtle"
        >
          <span>Exit to Landing Page</span>
          <ExternalLink className="w-3 h-3 text-zinc-400" />
        </Link>
      </div>
    </aside>
  );
}
