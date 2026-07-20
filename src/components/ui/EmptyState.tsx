"use client";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-16 px-8 text-center rounded-[var(--radius-xl)] border border-dashed border-[var(--border-primary)]",
        className
      )}
    >
      <div className="w-12 h-12 rounded-[var(--radius-lg)] bg-[var(--bg-secondary)] border border-[var(--border-primary)] flex items-center justify-center text-[var(--text-tertiary)] mb-4">
        {icon}
      </div>
      <h3 className="text-[16px] font-[var(--font-serif)] text-[var(--text-primary)] mb-1">{title}</h3>
      {description && (
        <p className="text-[13px] text-[var(--text-tertiary)] max-w-xs mb-5">{description}</p>
      )}
      {action}
    </div>
  );
}
