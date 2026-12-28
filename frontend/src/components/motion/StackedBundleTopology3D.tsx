"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FileText, GitCompare, AlertTriangle, ShieldCheck, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BundleLayerItem {
  id: string;
  title: string;
  role: string;
  meta: string;
  clauseTag: string;
  highlightTone?: "critical" | "warning" | "safe";
}

interface StackedBundleTopology3DProps {
  layers?: BundleLayerItem[];
  mismatchLabel?: string;
  mismatchSublabel?: string;
  className?: string;
  compact?: boolean;
}

const DEFAULT_LAYERS: BundleLayerItem[] = [
  {
    id: "brochure",
    title: "Marketing Brochure",
    role: "Promotional Offer",
    meta: "1,650 sq.ft Carpet • ₹1.35 Cr All-In",
    clauseTag: "Pg 4 Advertised Spec",
    highlightTone: "safe",
  },
  {
    id: "allotment",
    title: "Allotment Letter",
    role: "Booking Confirmation",
    meta: "₹1.35 Cr • 10% Booking Paid",
    clauseTag: "Sec 2 Schedule",
    highlightTone: "warning",
  },
  {
    id: "agreement",
    title: "Builder-Buyer Agreement",
    role: "Executed Contract",
    meta: "1,540 sq.ft • 30 June 2028 + 180d Grace",
    clauseTag: "Cl 4.1 & Cl 8.1",
    highlightTone: "critical",
  },
];

/**
 * StackedBundleTopology3D
 * Interactive CSS 3D perspective document stack representing the uploaded bundle.
 * On hover or toggle, document sheets fan apart in 3D space (rotateX/Y/translateZ)
 * revealing glowing cross-document contradiction connectors.
 */
export function StackedBundleTopology3D({
  layers = DEFAULT_LAYERS,
  mismatchLabel = "Cross-Document Mismatch Detected",
  mismatchSublabel = "110 sq.ft area variance • +180-day grace slippage",
  className,
  compact = false,
}: StackedBundleTopology3DProps) {
  const [isFanned, setIsFanned] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const visibleLayers = layers.slice(0, 3);

  const toneStyles = (tone?: "critical" | "warning" | "safe") => {
    switch (tone) {
      case "critical":
        return {
          pill: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
          dot: "bg-[#B91C1C]",
          icon: "text-[#B91C1C]",
          glow: "shadow-[0_12px_30px_-8px_rgba(185,28,28,0.18)]",
        };
      case "warning":
        return {
          pill: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
          dot: "bg-[#B45309]",
          icon: "text-[#B45309]",
          glow: "shadow-[0_12px_30px_-8px_rgba(180,83,9,0.16)]",
        };
      default:
        return {
          pill: "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]",
          dot: "bg-[#14532D]",
          icon: "text-[#14532D]",
          glow: "shadow-[0_12px_30px_-8px_rgba(20,83,45,0.16)]",
        };
    }
  };

  return (
    <div
      className={cn(
        "rounded-2xl border border-[#E7E5DF] bg-white p-5 sm:p-6 shadow-paper relative overflow-hidden group",
        className
      )}
      onMouseEnter={() => setIsFanned(true)}
      onMouseLeave={() => setIsFanned(false)}
    >
      {/* Header strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E7E5DF]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] flex items-center justify-center text-[#14532D]">
            <Layers className="w-3.5 h-3.5" />
          </div>
          <div className="text-left">
            <span className="text-xs font-semibold text-[#1C1917] block leading-tight">
              3D Bundle Topology &amp; Clause Links
            </span>
            <span className="text-[11px] text-[#78716C]">
              {isFanned ? "Inspecting fanned clause connectors" : "Hover or tap to fan document layers"}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsFanned((prev) => !prev)}
          className="px-2.5 py-1 rounded-md border border-[#E7E5DF] bg-[#F4F2EC] hover:bg-[#EDEAE2] text-[11px] font-medium text-[#1C1917] transition-colors"
          aria-pressed={isFanned}
        >
          {isFanned ? "Stack View" : "Fan Layers"}
        </button>
      </div>

      {/* 3D Perspective Stage */}
      <div
        className={cn(
          "relative perspective-1200 flex items-center justify-center",
          compact ? "h-[245px] mt-3" : "h-[290px] sm:h-[310px] mt-4"
        )}
      >
        {/* Glowing SVG Cross-Document Connector Arcs (revealed when fanned) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 260"
          className={cn(
            "absolute inset-0 w-full h-full pointer-events-none z-20 transition-opacity duration-300",
            isFanned ? "opacity-100" : "opacity-35"
          )}
        >
          <defs>
            <linearGradient id="clauseLinkRedAmber" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#14532D" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#B45309" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#B91C1C" stopOpacity="0.95" />
            </linearGradient>
            <filter id="warmLineGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Animated dashed connector between brochure -> allotment -> agreement */}
          <motion.path
            d="M 332 48 C 390 66, 392 120, 344 134 C 392 150, 388 198, 336 214"
            fill="none"
            stroke="url(#clauseLinkRedAmber)"
            strokeWidth="2.2"
            strokeDasharray="5 4"
            filter="url(#warmLineGlow)"
            initial={{ pathLength: 0.35, opacity: 0.4 }}
            animate={{
              pathLength: isFanned ? 1 : 0.45,
              opacity: isFanned ? 0.95 : 0.45,
            }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: "easeOut" }}
          />

          {/* Connector Nodes */}
          <circle cx="332" cy="48" r="4" fill="#14532D" />
          <circle cx="344" cy="134" r="4.5" fill="#B45309" />
          <circle cx="336" cy="214" r="5" fill="#B91C1C" />
        </svg>

        {/* 3D Stacked Paper Sheets */}
        <div className="relative w-full max-w-[380px] h-full flex items-center justify-center preserve-3d">
          {visibleLayers.map((layer, index) => {
            const styles = toneStyles(layer.highlightTone);
            // Compute gentle fanned vs stacked 3D transforms
            const restY = (index - 1) * 18;
            const restZ = (1 - index) * 24;
            const fannedY = (index - 1) * (compact ? 64 : 78);
            const fannedZ = (2 - index) * 22;

            return (
              <motion.div
                key={layer.id}
                animate={
                  shouldReduceMotion
                    ? { y: isFanned ? fannedY : restY }
                    : {
                        y: isFanned ? fannedY : restY,
                        z: isFanned ? fannedZ : restZ,
                        rotateX: isFanned ? 12 : 24,
                        rotateY: isFanned ? -4 : -8,
                        rotateZ: isFanned ? 0 : (index - 1) * 1.5,
                        scale: isFanned ? 1 : 1 - index * 0.025,
                      }
                }
                transition={{
                  type: "spring",
                  stiffness: 220,
                  damping: 22,
                  delay: index * 0.03,
                }}
                style={{
                  zIndex: 10 + (visibleLayers.length - index),
                  transformStyle: "preserve-3d",
                }}
                className={cn(
                  "absolute w-[92%] sm:w-[94%] rounded-xl border border-[#E7E5DF] bg-white p-3.5 sm:p-4 text-left transition-shadow duration-300",
                  isFanned ? styles.glow : "shadow-paper-lift"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-7 h-7 rounded-lg bg-[#F9F8F5] border border-[#E7E5DF] flex items-center justify-center shrink-0">
                      <FileText className={cn("w-3.5 h-3.5", styles.icon)} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#1C1917] truncate">
                        {layer.title}
                      </div>
                      <div className="text-[10px] text-[#78716C] truncate">
                        {layer.role}
                      </div>
                    </div>
                  </div>

                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-mono font-medium border shrink-0",
                      styles.pill
                    )}
                  >
                    {layer.clauseTag}
                  </span>
                </div>

                <div className="mt-2.5 pt-2 border-t border-[#F4F2EC] flex items-center justify-between text-[11px]">
                  <span className="font-mono text-[#57534E] truncate">{layer.meta}</span>
                  <span className={cn("w-2 h-2 rounded-full shrink-0", styles.dot)} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Bottom Mismatch Callout Pill */}
      <div className="mt-3 pt-3 border-t border-[#E7E5DF] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex items-center gap-1.5 font-medium text-[#B91C1C]">
          {mismatchLabel.toLowerCase().includes("verified") ||
          mismatchLabel.toLowerCase().includes("aligned") ? (
            <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5 text-[#B91C1C]" />
          )}
          <span
            className={
              mismatchLabel.toLowerCase().includes("verified") ||
              mismatchLabel.toLowerCase().includes("aligned")
                ? "text-[#15803D]"
                : "text-[#B91C1C]"
            }
          >
            {mismatchLabel}
          </span>
        </div>
        <span className="text-[11px] font-mono text-[#57534E] inline-flex items-center gap-1">
          <GitCompare className="w-3 h-3 text-[#B45309]" />
          {mismatchSublabel}
        </span>
      </div>
    </div>
  );
}
