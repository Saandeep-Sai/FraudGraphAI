import React from "react";
import { cn } from "../../lib/utils";

const TONES = {
  neutral: "text-[#b4bac4] bg-white/[0.05]",
  accent: "text-[#a9cde6] bg-[#7cb4d8]/10",
  danger: "text-[#f0a3ab] bg-[#e2727f]/12",
  warning: "text-[#e6c38c] bg-[#d6a65c]/12",
  success: "text-[#9ed4b8] bg-[#6fbf98]/12",
  violet: "text-[#c4b8e8] bg-[#a594d6]/12",
  muted: "text-[#7d8490] bg-white/[0.03]",
};

const VARIANT_TONE = {
  default: "neutral",
  neutral: "neutral",
  common: "muted",
  cobalt: "accent",
  cyan: "accent",
  url: "accent",
  domain: "violet",
  phone: "success",
  payment: "warning",
  high: "danger",
  medium: "warning",
  low: "success",
  high_risk: "danger",
  suspicious: "warning",
  no_strong_risk_detected: "success",
  insufficient_data: "muted",
  confirmed: "success",
  needs_review: "warning",
  dismissed: "muted",
};

export function Badge({
  children,
  variant = "default",
  className,
  dot = false,
  dotColor,
  size = "md",
  ...props
}) {
  const sizeClasses = {
    sm: "px-1.5 py-0.5 text-[11px]",
    md: "px-2 py-0.5 text-xs",
    lg: "px-2.5 py-1 text-xs",
  };

  const tone = TONES[VARIANT_TONE[variant] || "neutral"];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md font-medium leading-tight whitespace-nowrap capitalize",
        sizeClasses[size] || sizeClasses.md,
        tone,
        className
      )}
      {...props}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", dotColor || "bg-current")} />}
      {children}
    </span>
  );
}
