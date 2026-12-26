import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "outline" | "emerald" | "amber" | "rose" | "purple" | "blue";
}

export function Badge({
  className,
  variant = "default",
  children,
  ...props
}: BadgeProps) {
  const base =
    "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors";

  const variants = {
    default: "bg-[#F4F2EC] text-[#57534E] border border-[#E7E5DF]",
    secondary: "bg-[#EDEAE2] text-[#1C1917] border border-[#D6D3CB]",
    outline: "bg-white text-[#57534E] border border-[#E7E5DF]",
    emerald: "bg-[#F0FDF4] text-[#15803D] border border-[#BBF7D0]",
    amber: "bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]",
    rose: "bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA]",
    purple: "bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE]",
    blue: "bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]",
  };

  return (
    <span className={cn(base, variants[variant], className)} {...props}>
      {children}
    </span>
  );
}
