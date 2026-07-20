"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { FileText, Database, Calendar, Search } from "lucide-react";

const navItems = [
  { view: "notes" as const, icon: FileText, label: "Notes" },
  { view: "database" as const, icon: Database, label: "DBs" },
  { view: "calendar" as const, icon: Calendar, label: "Cal" },
];

export function BottomNav() {
  const pathname = usePathname();
  const { activeWorkspace, toggleSearch } = useAppStore();

  return (
    <nav className="sb-bottomnav hidden fixed bottom-0 left-0 right-0 z-40 items-center justify-around h-[60px] bg-white border-t border-[var(--border-primary)]">
      {navItems.map((item) => {
        const href = `/${activeWorkspace}/${item.view}`;
        const isActive = pathname?.startsWith(href);
        const Icon = item.icon;

        return (
          <Link
            key={item.view}
            href={href}
            className={cn(
              "flex flex-col items-center gap-0.5 px-4 py-1.5 text-[11px] font-semibold transition-colors",
              isActive ? "text-[var(--accent-primary)]" : "text-[var(--text-tertiary)]"
            )}
          >
            <Icon size={20} strokeWidth={isActive ? 2 : 1.5} />
            {item.label}
          </Link>
        );
      })}
      <button
        onClick={toggleSearch}
        className="flex flex-col items-center gap-0.5 px-4 py-1.5 text-[11px] font-semibold text-[var(--text-tertiary)] transition-colors"
      >
        <Search size={20} strokeWidth={1.5} />
        Search
      </button>
    </nav>
  );
}
