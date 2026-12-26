import React from "react";
import {
  AlertTriangle,
  AlertOctagon,
  AlertCircle,
  Info,
  GitCompare,
  CheckCircle2,
  FileQuestion,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SeverityLevel, FindingType } from "@/types/transaction";

export type BadgeTone =
  | SeverityLevel
  | FindingType
  | "POTENTIAL_INCONSISTENCY"
  | "REVIEW_REQUIRED";

interface SeverityBadgeProps {
  type: BadgeTone;
  label?: string;
  size?: "sm" | "md";
  className?: string;
  showIcon?: boolean;
}

export function SeverityBadge({
  type,
  label,
  size = "md",
  className,
  showIcon = true,
}: SeverityBadgeProps) {
  let displayLabel = label;
  let icon = <Info className="w-3.5 h-3.5" />;
  let colorStyles = "bg-[#F4F2EC] text-[#57534E] border-[#E7E5DF]";

  switch (type) {
    case "CRITICAL":
      displayLabel = label || "Critical Risk";
      icon = <AlertOctagon className="w-3.5 h-3.5 text-[#B91C1C]" />;
      colorStyles = "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]";
      break;

    case "HIGH":
      displayLabel = label || "High Risk";
      icon = <AlertTriangle className="w-3.5 h-3.5 text-[#B91C1C]" />;
      colorStyles = "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]";
      break;

    case "MEDIUM":
    case "REVIEW_REQUIRED":
      displayLabel = label || (type === "REVIEW_REQUIRED" ? "Review Required" : "Medium Risk");
      icon = <AlertCircle className="w-3.5 h-3.5 text-[#B45309]" />;
      colorStyles = "bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]";
      break;

    case "LOW":
      displayLabel = label || "Low Risk";
      icon = <Info className="w-3.5 h-3.5 text-[#1D4ED8]" />;
      colorStyles = "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]";
      break;

    case "INCONSISTENCY":
    case "POTENTIAL_INCONSISTENCY":
      displayLabel = label || "Potential Inconsistency";
      icon = <GitCompare className="w-3.5 h-3.5 text-[#6D28D9]" />;
      colorStyles = "bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]";
      break;

    case "VERIFIED":
      displayLabel = label || "Verified / Balanced";
      icon = <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />;
      colorStyles = "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]";
      break;

    case "INFORMATION":
      displayLabel = label || "Information";
      icon = <FileQuestion className="w-3.5 h-3.5 text-[#57534E]" />;
      colorStyles = "bg-[#F4F2EC] text-[#57534E] border-[#E7E5DF]";
      break;

    default:
      displayLabel = label || type;
      break;
  }

  const sizeClasses =
    size === "sm"
      ? "text-[11px] px-2 py-0.5 gap-1.5"
      : "text-xs px-2.5 py-1 gap-1.5";

  return (
    <span
      className={cn(
        "inline-flex items-center font-medium rounded-md border tracking-tight transition-colors",
        sizeClasses,
        colorStyles,
        className
      )}
    >
      {showIcon && <span className="flex-shrink-0">{icon}</span>}
      <span>{displayLabel}</span>
    </span>
  );
}
