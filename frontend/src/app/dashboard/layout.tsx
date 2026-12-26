"use client";

import React, { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { DashboardHeader } from "@/components/layout/DashboardHeader";
import { LegalDisclaimerNotice } from "@/components/shared/LegalDisclaimerNotice";
import { CommandPalette } from "@/components/palette/CommandPalette";
import { ToastContainer } from "@/components/ui/ToastContainer";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F9F8F5] text-[#1C1917]">
      {/* Global Command Palette (⌘K) */}
      <CommandPalette />

      {/* Global Toast Container */}
      <ToastContainer />

      {/* Desktop Persistent Sidebar */}
      <div className="hidden md:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Drawer Backdrop & Sidebar */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#1C1917]/40 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white z-50 shadow-paper-deep">
            <Sidebar onClose={() => setMobileSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto min-h-screen">
        <DashboardHeader
          onMenuToggle={() => setMobileSidebarOpen(!mobileSidebarOpen)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
        <div className="p-4 sm:p-6 border-t border-[#E7E5DF] text-center max-w-7xl mx-auto w-full">
          <LegalDisclaimerNotice variant="compact" className="justify-center" />
        </div>
      </div>
    </div>
  );
}
