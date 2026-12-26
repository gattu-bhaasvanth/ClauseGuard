import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "emerald";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14532D]/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F9F8F5] disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]";

    const variants = {
      primary:
        "bg-[#1C1917] text-white hover:bg-[#292524] shadow-paper border border-[#1C1917] font-semibold",
      secondary:
        "bg-[#F4F2EC] text-[#1C1917] hover:bg-[#EDEAE2] border border-[#E7E5DF] shadow-sm",
      outline:
        "bg-white text-[#1C1917] hover:bg-[#F4F2EC] border border-[#E7E5DF] shadow-sm",
      ghost:
        "bg-transparent text-[#57534E] hover:text-[#1C1917] hover:bg-[#F4F2EC]",
      danger:
        "bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2] border border-[#FECACA]",
      emerald:
        "bg-[#14532D] text-white hover:bg-[#0F3F22] font-semibold shadow-forest-glow border border-[#14532D]",
    };

    const sizes = {
      sm: "h-8 px-3 text-xs gap-1.5",
      md: "h-9 px-4 text-sm gap-2",
      lg: "h-11 px-5 text-base gap-2.5",
      icon: "h-9 w-9 p-0",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading ? (
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : null}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
