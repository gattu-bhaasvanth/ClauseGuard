import React from "react";

/**
 * AmbientBackground
 * Warm Legal Paper ambient drafting texture:
 * - Subtle paper grain dot pattern & warm architectural micro-grid
 * - Gentle sunlight / parchment radiance (ultra-low opacity warm amber + forest tint)
 * - Hardware-accelerated CSS respecting prefers-reduced-motion
 */
export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden select-none bg-[#F9F8F5]"
    >
      {/* Subtle paper-grain & drafting texture */}
      <div className="absolute inset-0 paper-grain-surface opacity-70" />

      {/* Ambient top forest wash */}
      <div className="absolute -top-44 left-1/2 -translate-x-1/2 w-[960px] h-[520px] bg-gradient-to-tr from-[#14532D]/[0.045] via-[#15803D]/[0.025] to-transparent blur-[120px] rounded-full motion-safe:animate-ambient-slow" />

      {/* Ambient warm parchment / ochre depth */}
      <div className="absolute top-1/3 -right-40 w-[640px] h-[520px] bg-gradient-to-bl from-[#B45309]/[0.035] via-[#E7E5DF]/40 to-transparent blur-[140px] rounded-full motion-safe:animate-ambient-reverse" />

      {/* Faint hairline drafting grid masked nicely from the top */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(28,25,23,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(28,25,23,0.03)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_60%,transparent_100%)]" />
    </div>
  );
}
