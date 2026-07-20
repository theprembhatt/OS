"use client";

import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "secondary", size = "md", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-medium rounded-[var(--radius-md)] transition-all duration-150",
          "focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/25",
          "active:scale-[0.98]",
          "disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100",
          {
            "bg-[var(--accent-primary)] text-white shadow-[0_1px_2px_rgba(26,20,12,0.15),inset_0_1px_0_rgba(255,255,255,0.12)] hover:bg-[var(--accent-primary-hover)] hover:shadow-[var(--shadow-md)] active:bg-[var(--accent-primary-hover)]":
              variant === "primary",
            "bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-primary)] shadow-[var(--shadow-sm)] hover:bg-[var(--bg-secondary)] hover:border-[var(--border-secondary)] active:bg-[var(--bg-tertiary)]":
              variant === "secondary",
            "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] active:bg-[var(--bg-tertiary)]":
              variant === "ghost",
            "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 active:bg-red-100":
              variant === "danger",
          },
          {
            "text-[12px] px-2.5 py-1": size === "sm",
            "text-[13px] px-3.5 py-1.5": size === "md",
            "text-[14px] px-5 py-2.5": size === "lg",
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
