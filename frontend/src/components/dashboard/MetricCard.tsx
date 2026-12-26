import React from "react";
import { LucideIcon } from "lucide-react";
import { TiltCard } from "@/components/motion/TiltCard";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  badgeText?: string;
  badgeType?: "neutral" | "emerald" | "amber" | "rose";
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  badgeText,
  badgeType = "neutral",
}: MetricCardProps) {
  const badgeColors = {
    neutral: "bg-[#F4F2EC] text-[#57534E] border-[#E7E5DF]",
    emerald: "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]",
    amber: "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]",
    rose: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
  };

  return (
    <TiltCard className="p-5 flex flex-col justify-between group">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-[#57534E] uppercase tracking-wider">
          {title}
        </span>
        <div className="w-8 h-8 rounded-lg bg-[#F4F2EC] border border-[#E7E5DF] flex items-center justify-center text-[#57534E] group-hover:text-[#14532D] group-hover:border-[#BBF7D0] group-hover:bg-[#F0FDF4] transition-colors">
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-[#1C1917] font-mono">
            {value}
          </span>
          {badgeText && (
            <span
              className={cn(
                "text-[10px] font-medium px-2 py-0.5 rounded-full border",
                badgeColors[badgeType]
              )}
            >
              {badgeText}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-xs text-[#78716C] mt-1 leading-normal">{subtitle}</p>
        )}
      </div>
    </TiltCard>
  );
}
