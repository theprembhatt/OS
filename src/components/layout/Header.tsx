"use client";

import { usePathname } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { WORKSPACES } from "@/lib/types";
import { Plus, PanelLeft } from "lucide-react";

export function Header() {
  const pathname = usePathname();
  const { activeWorkspace, notes, databases, sidebarOpen, toggleSidebar, createNote } = useAppStore();

  const workspace = WORKSPACES.find((w) => w.id === activeWorkspace) ?? WORKSPACES[0];

  const getBreadcrumb = () => {
    const noteMatch = pathname?.match(/\/notes\/([^/]+)/);
    if (noteMatch) {
      const note = notes.find((n) => n.id === noteMatch[1]);
      return note?.title || "Untitled";
    }
    if (pathname?.includes("/notes")) return "All Notes";

    const dbMatch = pathname?.match(/\/database\/([^/]+)/);
    if (dbMatch) {
      const db = databases.find((d) => d.id === dbMatch[1]);
      return db?.title || "Database";
    }
    if (pathname?.includes("/database")) return "Databases";

    if (pathname?.includes("/calendar")) return "Calendar";
    if (pathname?.includes("/settings")) return "Settings";
    return "All Notes";
  };

  const handleNew = () => {
    const note = createNote(activeWorkspace);
    window.location.href = `/${activeWorkspace}/notes/${note.id}`;
  };

  return (
    <header
      className="h-[52px] flex-none flex items-center justify-between px-5 border-b border-[var(--border-primary)]"
      style={{ background: "var(--bg-primary)" }}
    >
      <div className="flex items-center gap-2.5 min-w-0 overflow-hidden">
        <button
          onClick={toggleSidebar}
          className="p-1 -ml-1 rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-secondary)] transition-colors flex-shrink-0"
          title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          <PanelLeft size={15} />
        </button>
        <div className="flex items-center gap-1.5 text-[13px] min-w-0">
          <span className="font-semibold flex-shrink-0" style={{ color: workspace.color }}>
            {workspace.name}
          </span>
          <span className="text-[var(--text-faint)]">/</span>
          <span className="text-[var(--text-primary)] truncate">{getBreadcrumb()}</span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 flex-none">
        <button
          onClick={handleNew}
          className="flex items-center gap-1 border border-[var(--border-primary)] bg-white rounded-[7px] px-3 py-1.5 text-[13px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
        >
          <Plus size={14} />
          New
        </button>
      </div>
    </header>
  );
}
