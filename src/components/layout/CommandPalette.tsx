"use client";

import { useAppStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import { Search, FileText, Database, Calendar, X, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function CommandPalette() {
  const router = useRouter();
  const {
    searchOpen,
    toggleSearch,
    notes,
    databases,
    activeWorkspace,
  } = useAppStore();

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset search state when the palette transitions from closed to open.
  // Adjusting state during render (rather than in an effect) avoids an extra render pass.
  const [prevSearchOpen, setPrevSearchOpen] = useState(searchOpen);
  if (searchOpen !== prevSearchOpen) {
    setPrevSearchOpen(searchOpen);
    if (searchOpen) {
      setQuery("");
      setSelectedIndex(0);
    }
  }

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        toggleSearch();
      }
      if (e.key === "Escape" && searchOpen) {
        toggleSearch();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [searchOpen, toggleSearch]);

  useEffect(() => {
    if (!searchOpen) return;
    const id = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(id);
  }, [searchOpen]);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    const items: { id: string; type: string; title: string; icon: React.ReactNode; href: string }[] = [];

    notes
      .filter((n) => n.workspaceId === activeWorkspace && !n.isArchived)
      .forEach((note) => {
        if (note.title.toLowerCase().includes(q) || note.tags.some((t) => t.toLowerCase().includes(q))) {
          items.push({
            id: note.id,
            type: "note",
            title: note.title,
            icon: <FileText size={15} />,
            href: `/${activeWorkspace}/notes/${note.id}`,
          });
        }
      });

    databases
      .filter((d) => d.workspaceId === activeWorkspace)
      .forEach((db) => {
        if (db.title.toLowerCase().includes(q)) {
          items.push({
            id: db.id,
            type: "database",
            title: db.title,
            icon: <Database size={15} />,
            href: `/${activeWorkspace}/database/${db.id}`,
          });
        }
      });

    items.push({
      id: "calendar",
      type: "calendar",
      title: "Calendar",
      icon: <Calendar size={15} />,
      href: `/${activeWorkspace}/calendar`,
    });

    return items;
  }, [query, notes, databases, activeWorkspace]);

  const handleQueryChange = useCallback((val: string) => {
    setQuery(val);
    setSelectedIndex(0);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" && results[selectedIndex]) {
        router.push(results[selectedIndex].href);
        toggleSearch();
      }
    },
    [results, selectedIndex, router, toggleSearch]
  );

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
      <div className="fixed inset-0 bg-[var(--bg-overlay)] backdrop-blur-[2px]" onClick={toggleSearch} />
      <div className="relative w-full max-w-lg bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-[var(--radius-xl)] shadow-[var(--shadow-xl)] animate-scale-in overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-primary)]">
          <Search size={16} className="text-[var(--text-tertiary)] flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search pages, databases, and more..."
            className="flex-1 bg-transparent text-[14px] text-[var(--text-primary)] outline-none placeholder:text-[var(--text-tertiary)]"
          />
          <button
            onClick={toggleSearch}
            className="text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {results.length > 0 && (
          <div className="max-h-64 overflow-y-auto p-1.5">
            {results.map((item, i) => (
              <button
                key={item.id}
                onClick={() => {
                  router.push(item.href);
                  toggleSearch();
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-[var(--radius-md)] text-[13px] transition-colors text-left",
                  i === selectedIndex
                    ? "bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]"
                )}
              >
                <span className="text-[var(--text-tertiary)]">{item.icon}</span>
                <span className="flex-1 truncate">{item.title}</span>
                <span className="text-[11px] text-[var(--text-tertiary)] capitalize">{item.type}</span>
                <ArrowRight size={12} className="text-[var(--text-tertiary)]" />
              </button>
            ))}
          </div>
        )}

        {query && results.length === 0 && (
          <div className="py-8 text-center text-[13px] text-[var(--text-tertiary)]">
            No results found for &ldquo;{query}&rdquo;
          </div>
        )}

        {!query && (
          <div className="py-8 text-center text-[13px] text-[var(--text-tertiary)]">
            Start typing to search...
          </div>
        )}
      </div>
    </div>
  );
}
