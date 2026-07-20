"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import { cn, getInitials } from "@/lib/utils";
import {
  Database,
  Search,
  Plus,
  Settings,
  ChevronDown,
  Star,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";
import { WORKSPACES, type Note, type WorkspaceId } from "@/lib/types";

function buildNoteTree(notes: Note[]) {
  const byParent = new Map<string, Note[]>();
  notes.forEach((n) => {
    const key = n.parentId || "root";
    byParent.set(key, [...(byParent.get(key) || []), n]);
  });
  const flat: { note: Note; depth: number }[] = [];
  const walk = (parentKey: string, depth: number) => {
    (byParent.get(parentKey) || []).forEach((note) => {
      flat.push({ note, depth });
      walk(note.id, depth + 1);
    });
  };
  walk("root", 0);
  return { flat, byParent };
}

export function Sidebar() {
  const pathname = usePathname();
  const {
    activeWorkspace,
    setActiveWorkspace,
    notes,
    databases,
    teamMembers,
    createNote,
    createDatabase,
    toggleSearch,
    sidebarOpen,
  } = useAppStore();

  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    notes: true,
    databases: true,
    favorites: true,
  });

  const workspaceNotes = notes.filter((n) => n.workspaceId === activeWorkspace && !n.isArchived);
  const favoriteNotes = workspaceNotes.filter((n) => n.isFavorite);
  const workspaceDatabases = databases.filter((d) => d.workspaceId === activeWorkspace);
  const workspaceTeam = teamMembers.filter((m) => m.workspaceId === activeWorkspace);
  const currentUser = teamMembers.find((m) => m.role === "owner") || teamMembers[0];

  const { flat: noteTree, byParent } = buildNoteTree(workspaceNotes);

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const switchWorkspace = (id: WorkspaceId) => {
    if (id === activeWorkspace) return;
    setActiveWorkspace(id);
    const pathWithoutWorkspace = pathname?.replace(`/${activeWorkspace}`, "") || "";
    window.location.assign(`/${id}${pathWithoutWorkspace}`);
  };

  const handleCreateNote = () => {
    const note = createNote(activeWorkspace);
    window.location.href = `/${activeWorkspace}/notes/${note.id}`;
  };

  const handleCreateDatabase = () => {
    const db = createDatabase(activeWorkspace);
    window.location.href = `/${activeWorkspace}/database/${db.id}`;
  };

  const rowClass = (active: boolean) =>
    cn(
      "flex items-center gap-2 w-full text-left rounded-[7px] py-[7px] text-[13.5px] transition-colors mb-px",
      active
        ? "font-semibold text-[var(--text-primary)]"
        : "font-normal text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]/60"
    );

  const rowStyle = (active: boolean, depth = 0): React.CSSProperties => ({
    paddingLeft: 8 + depth * 16,
    paddingRight: 8,
    background: active ? "var(--accent-primary-wash)" : undefined,
  });

  return (
    <aside
      className={cn(
        "sb-sidebar fixed left-0 top-0 bottom-0 z-30 flex-none flex flex-col bg-[var(--bg-secondary)] border-r border-[var(--border-primary)] transition-all duration-200 ease-out",
        sidebarOpen ? "w-[264px]" : "w-0 overflow-hidden"
      )}
    >
      <div className="flex items-center gap-2 px-4 pt-[18px] pb-3">
        <div
          className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center text-white text-[13px] font-semibold flex-shrink-0"
          style={{ background: "var(--accent-primary)", fontFamily: "var(--font-serif)" }}
        >
          S
        </div>
        <span className="text-[15px] font-semibold truncate" style={{ fontFamily: "var(--font-serif)" }}>
          Second Brain
        </span>
      </div>

      <div className="mx-4 mb-3.5 flex bg-[var(--bg-tertiary)] rounded-[9px] p-[3px] gap-0.5">
        {WORKSPACES.map((w) => {
          const active = w.id === activeWorkspace;
          return (
            <button
              key={w.id}
              onClick={() => switchWorkspace(w.id)}
              className={cn(
                "flex-1 rounded-[6px] py-1.5 text-[12.5px] font-semibold transition-colors",
                active ? "bg-white shadow-sm" : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
              )}
              style={active ? { color: w.color } : undefined}
            >
              {w.name}
            </button>
          );
        })}
      </div>

      <button
        onClick={toggleSearch}
        className="mx-4 mb-4 flex items-center justify-between gap-2 px-2.5 py-2 bg-white border border-[var(--border-primary)] rounded-[8px] text-[13px] text-[var(--text-tertiary)] cursor-pointer text-left"
      >
        <span className="flex items-center gap-2">
          <Search size={14} className="opacity-70" />
          Search
        </span>
        <span className="text-[11px] bg-[var(--bg-secondary)] text-[var(--text-secondary)] px-1.5 py-0.5 rounded-[5px] font-mono">
          ⌘K
        </span>
      </button>

      <div className="flex-1 overflow-y-auto px-2.5 pb-3">
        {favoriteNotes.length > 0 && (
          <div className="mb-1">
            <button
              onClick={() => toggleSection("favorites")}
              className="w-full flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
            >
              {expandedSections.favorites ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
              Favorites
            </button>
            {expandedSections.favorites &&
              favoriteNotes.map((note) => {
                const active = pathname === `/${activeWorkspace}/notes/${note.id}`;
                return (
                  <Link
                    key={note.id}
                    href={`/${activeWorkspace}/notes/${note.id}`}
                    className={rowClass(active)}
                    style={rowStyle(active)}
                  >
                    <Star size={12} style={{ color: "var(--accent-primary)" }} className="flex-shrink-0" fill="currentColor" />
                    <span className="truncate">{note.title}</span>
                  </Link>
                );
              })}
          </div>
        )}

        <div className="mt-3.5">
          <div className="flex items-center justify-between px-2 py-1">
            <button
              onClick={() => toggleSection("notes")}
              className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
            >
              {expandedSections.notes ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
              Notes
            </button>
            <button
              onClick={handleCreateNote}
              className="p-0.5 rounded hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
            >
              <Plus size={13} />
            </button>
          </div>
          {expandedSections.notes &&
            (noteTree.length === 0 ? (
              <p className="px-3.5 py-1 text-[12px] text-[var(--text-faint)] italic">No pages yet</p>
            ) : (
              noteTree.map(({ note, depth }) => {
                const active = pathname === `/${activeWorkspace}/notes/${note.id}`;
                const hasChildren = (byParent.get(note.id) || []).length > 0;
                return (
                  <Link
                    key={note.id}
                    href={`/${activeWorkspace}/notes/${note.id}`}
                    className={rowClass(active)}
                    style={rowStyle(active, depth)}
                  >
                    <span className="text-[12px] opacity-65 w-3 flex-shrink-0 text-center">
                      {hasChildren ? "▾" : "–"}
                    </span>
                    <span className="truncate">{note.title}</span>
                  </Link>
                );
              })
            ))}
        </div>

        <div className="mt-3.5">
          <div className="flex items-center justify-between px-2 py-1">
            <button
              onClick={() => toggleSection("databases")}
              className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
            >
              {expandedSections.databases ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
              Databases
            </button>
            <button
              onClick={handleCreateDatabase}
              className="p-0.5 rounded hover:bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
            >
              <Plus size={13} />
            </button>
          </div>
          {expandedSections.databases &&
            (workspaceDatabases.length === 0 ? (
              <p className="px-3.5 py-1 text-[12px] text-[var(--text-faint)] italic">No databases yet</p>
            ) : (
              workspaceDatabases.map((db) => {
                const active = pathname?.startsWith(`/${activeWorkspace}/database/${db.id}`) ?? false;
                return (
                  <Link
                    key={db.id}
                    href={`/${activeWorkspace}/database/${db.id}`}
                    className={rowClass(active)}
                    style={rowStyle(active)}
                  >
                    <Database size={13} className="opacity-75 flex-shrink-0" />
                    <span className="truncate">{db.title}</span>
                  </Link>
                );
              })
            ))}
        </div>

        {workspaceTeam.length > 0 && (
          <div className="mt-3.5">
            <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
              Team
            </div>
            <div className="flex flex-wrap gap-1.5 px-2 py-1">
              {workspaceTeam.map((p) => (
                <div
                  key={p.id}
                  title={p.name}
                  className="w-[26px] h-[26px] rounded-full text-white text-[11px] font-semibold flex items-center justify-center flex-shrink-0"
                  style={{ background: "var(--accent-primary)" }}
                >
                  {getInitials(p.name)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-[var(--border-primary)] px-4 py-2.5 flex items-center justify-between">
        {currentUser && (
          <div className="flex items-center gap-2 text-[13px] text-[var(--text-secondary)]">
            <div className="w-[22px] h-[22px] rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-[11px] font-semibold text-[var(--text-secondary)]">
              {getInitials(currentUser.name)}
            </div>
            {currentUser.name}
          </div>
        )}
        <Link
          href={`/${activeWorkspace}/settings`}
          className="p-1 rounded text-[var(--text-tertiary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
        >
          <Settings size={15} />
        </Link>
      </div>
    </aside>
  );
}
