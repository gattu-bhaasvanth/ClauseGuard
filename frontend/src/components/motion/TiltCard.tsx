"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  liftY?: number;
}

/**
 * TiltCard
 * Lightweight mouse-tracking 3D perspective card (±3deg) with layered warm elevation lift.
 * Respects prefers-reduced-motion automatically.
 */
export function TiltCard({
  children,
  className,
  maxTilt = 3,
  liftY = -3,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.6 };
  const smoothX = useSpring(x, springConfig);
  const smoothY = useSpring(y, springConfig);

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    x.set(Math.max(0, Math.min(1, px)));
    y.set(Math.max(0, Math.min(1, py)));
  };

  const handleMouseLeave = () => {
    x.set(0.5);
    y.set(0.5);
  };

  if (shouldReduceMotion) {
    return (
      <div
        className={cn(
          "rounded-xl border border-[#E7E5DF] bg-white shadow-paper transition-shadow duration-200 hover:shadow-paper-lift",
          className
        )}
      >
        {children}
      </div>
    );
  }

  return (
    <div className="perspective-1200">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        whileHover={{ y: liftY }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className={cn(
          "rounded-xl border border-[#E7E5DF] bg-white shadow-paper hover:shadow-paper-lift hover:border-[#D6D3CB] transition-colors duration-200 will-change-transform",
          className
        )}
      >
        {children}
      </motion.div>
    </div>
  );
}
