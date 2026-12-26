"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Shield, ArrowRight, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E7E5DF] bg-[#F9F8F5]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-center text-[#14532D] group-hover:border-[#14532D] transition-colors shadow-sm">
            <Shield className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-tight text-[#1C1917]">
                ClauseGuard
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#F4F2EC] border border-[#E7E5DF] text-[#14532D] font-semibold">
                v1.0
              </span>
            </div>
            <span className="text-[10px] text-[#78716C] hidden sm:inline-block">
              Real-Estate Transaction Intelligence
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-medium text-[#57534E]">
          <a
            href="#how-it-works"
            className="hover:text-[#1C1917] transition-colors"
          >
            How It Works
          </a>
          <Link
            href="/dashboard/transactions/skyview-a1204"
            className="text-[#14532D] font-semibold hover:text-[#0F3F22] transition-colors"
          >
            Live Demo
          </Link>
        </nav>

        {/* Action Buttons */}
        <div className="hidden sm:flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="outline" size="sm">
              Dashboard
            </Button>
          </Link>
          <Link href="/dashboard/transactions/new">
            <Button variant="emerald" size="sm" className="gap-1.5">
              <span>Start Analysis</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        {/* Mobile Hamburger Toggle */}
        <div className="flex md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#57534E] hover:text-[#1C1917]"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#E7E5DF] bg-[#F9F8F5] px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-2 text-sm text-[#57534E]">
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 hover:text-[#1C1917]"
            >
              How It Works
            </a>
            <Link
              href="/dashboard/transactions/skyview-a1204"
              onClick={() => setMobileMenuOpen(false)}
              className="py-1 text-[#14532D] font-semibold"
            >
              Live Demo
            </Link>
          </nav>
          <div className="pt-2 flex flex-col gap-2">
            <Link href="/dashboard">
              <Button variant="outline" size="sm" className="w-full">
                View Dashboard
              </Button>
            </Link>
            <Link href="/dashboard/transactions/new">
              <Button variant="emerald" size="sm" className="w-full">
                Analyze a Transaction
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
