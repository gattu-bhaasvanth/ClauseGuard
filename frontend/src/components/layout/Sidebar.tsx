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
        "w-64 flex-shrink-0 flex flex-col justify-between border-r border-[#E7E5DF] bg-white/95 text-[#57534E] min-h-screen",
        className
      )}
    >
      {/* Top Brand Header */}
      <div>
        <div className="h-16 flex items-center justify-between px-5 border-b border-[#E7E5DF]">
          <Link
            href="/"
            className="flex items-center gap-2.5 group"
            onClick={onClose}
          >
            <div className="w-7 h-7 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-center text-[#14532D] group-hover:border-[#14532D] transition-colors">
              <Shield className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-[#1C1917] leading-none">
                ClauseGuard
              </span>
              <span className="text-[10px] text-[#78716C] font-mono mt-0.5">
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
                    ? "bg-[#14532D] text-white font-semibold shadow-sm"
                    : "text-[#57534E] hover:text-[#1C1917] hover:bg-[#F4F2EC]"
                )}
              >
                <Icon
                  className={cn(
                    "w-4 h-4 transition-colors",
                    isActive
                      ? "text-[#BBF7D0]"
                      : "text-[#78716C] group-hover:text-[#14532D]"
                  )}
                />
                <span className="flex-1">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Exit Link */}
      <div className="p-3 border-t border-[#E7E5DF]">
        <Link
          href="/"
          className="flex items-center justify-between px-3 py-1.5 text-[11px] text-[#57534E] hover:text-[#1C1917] transition-colors rounded-lg hover:bg-[#F4F2EC]"
        >
          <span>Exit to Landing Page</span>
          <ExternalLink className="w-3 h-3 text-[#78716C]" />
        </Link>
      </div>
    </aside>
  );
}
