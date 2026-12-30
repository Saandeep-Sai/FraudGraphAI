import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../lib/utils";

export const Button = React.forwardRef(function Button(
  {
    children,
    variant = "secondary",
    size = "md",
    className,
    disabled = false,
    loading = false,
    icon: Icon,
    ...props
  },
  ref
) {
  const baseClasses =
    "inline-flex items-center justify-center font-medium rounded-lg transition-colors duration-150 select-none whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7cb4d8]/50 disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none";

  const sizeClasses = {
    sm: "h-8 px-3 text-[13px] gap-1.5",
    md: "h-9 px-4 text-[13px] gap-2",
    lg: "h-10 px-5 text-sm gap-2",
    icon: "h-9 w-9 p-0 shrink-0",
    iconSm: "h-8 w-8 p-0 shrink-0",
  };

  const variantClasses = {
    primary:
      "bg-[#e8ecf1] text-[#0b0d12] hover:bg-white active:bg-[#d5dbe2]",
    secondary:
      "bg-white/[0.06] text-[#eceef2] border border-white/[0.08] hover:bg-white/[0.1] active:bg-white/[0.14]",
    teal:
      "bg-white/[0.06] text-[#eceef2] border border-white/[0.08] hover:bg-white/[0.1] active:bg-white/[0.14]",
    destructive:
      "bg-[#e2727f]/15 text-[#f0a3ab] border border-[#e2727f]/25 hover:bg-[#e2727f]/25",
    outline:
      "bg-transparent text-[#c9ced6] border border-white/[0.1] hover:bg-white/[0.06] hover:text-white",
    ghost:
      "bg-transparent text-[#9aa1ad] hover:bg-white/[0.06] hover:text-white",
  };

  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        baseClasses,
        sizeClasses[size] || sizeClasses.md,
        variantClasses[variant] || variantClasses.secondary,
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0 opacity-80" strokeWidth={1.75} />
      ) : null}
      {children}
    </button>
  );
});
