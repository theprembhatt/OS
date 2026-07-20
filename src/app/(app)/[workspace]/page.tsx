"use client";

import { useAppStore } from "@/lib/store";
import { cn, formatRelativeTime } from "@/lib/utils";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  FileText,
  Plus,
  Star,
  Database,
  Calendar,
  Sparkles,
  Sunrise,
  Map,
  Users,
  ArrowRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";
import { WORKSPACES, type WorkspaceId } from "@/lib/types";

const iconMap: Record<string, React.ReactNode> = {
  sparkles: <Sparkles size={16} />,
  sunrise: <Sunrise size={16} />,
  map: <Map size={16} />,
  users: <Users size={16} />,
  "file-text": <FileText size={16} />,
};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Burning the midnight oil";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function WorkspaceNotesPage() {
  const params = useParams();
  const workspaceId = params.workspace as WorkspaceId;
  const { notes, createNote, setActiveWorkspace } = useAppStore();
  const [hoveredNote, setHoveredNote] = useState<string | null>(null);

  useEffect(() => {
    setActiveWorkspace(workspaceId);
  }, [workspaceId, setActiveWorkspace]);

  const workspace = WORKSPACES.find((w) => w.id === workspaceId);
  const workspaceNotes = notes.filter(
    (n) => n.workspaceId === workspaceId && !n.isArchived && !n.parentId
  );
  const recentNotes = [...workspaceNotes].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const handleCreateNote = () => {
    const note = createNote(workspaceId);
    window.location.href = `/${workspaceId}/notes/${note.id}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      {/* Hero */}
      <div className="mb-12 relative">
        <div
          className="absolute -left-6 -top-4 w-40 h-40 rounded-full blur-3xl opacity-[0.12] pointer-events-none"
          style={{ background: workspace?.color }}
        />
        <span
          className="inline-block text-[11px] font-semibold uppercase tracking-[0.12em] mb-3 px-2.5 py-1 rounded-full"
          style={{ color: workspace?.color, background: `${workspace?.color}14` }}
        >
          {getGreeting()}
        </span>
        <h1 className="text-[40px] leading-none font-[var(--font-serif)] text-[var(--text-primary)] mb-2.5 tracking-tight">
          {workspace?.name}
        </h1>
        <p className="text-[14px] text-[var(--text-tertiary)] max-w-md">
          {workspaceId === "life"
            ? "Organize your personal life, habits, and goals"
            : "Manage projects, tasks, and team workflows"}
        </p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-12">
        <button
          onClick={handleCreateNote}
          className="flex items-center gap-3 p-4 bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-[var(--radius-xl)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 hover:border-[var(--accent-primary)]/25 transition-all duration-200 group text-left"
        >
          <div className="w-10 h-10 rounded-[var(--radius-lg)] bg-[var(--accent-primary-wash)] flex items-center justify-center text-[var(--accent-primary)] group-hover:bg-[var(--accent-primary)] group-hover:text-white transition-colors duration-200">
            <Plus size={18} />
          </div>
          <div>
            <span className="text-[13px] font-semibold text-[var(--text-primary)] block">New Page</span>
            <span className="text-[11.5px] text-[var(--text-tertiary)]">Create a note</span>
          </div>
        </button>

        <Link
          href={`/${workspaceId}/database`}
          className="flex items-center gap-3 p-4 bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-[var(--radius-xl)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 hover:border-blue-500/25 transition-all duration-200 group text-left"
        >
          <div className="w-10 h-10 rounded-[var(--radius-lg)] bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors duration-200">
            <Database size={18} />
          </div>
          <div>
            <span className="text-[13px] font-semibold text-[var(--text-primary)] block">Database</span>
            <span className="text-[11.5px] text-[var(--text-tertiary)]">Structured data</span>
          </div>
        </Link>

        <Link
          href={`/${workspaceId}/calendar`}
          className="flex items-center gap-3 p-4 bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-[var(--radius-xl)] shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 hover:border-emerald-500/25 transition-all duration-200 group text-left"
        >
          <div className="w-10 h-10 rounded-[var(--radius-lg)] bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-200">
            <Calendar size={18} />
          </div>
          <div>
            <span className="text-[13px] font-semibold text-[var(--text-primary)] block">Calendar</span>
            <span className="text-[11.5px] text-[var(--text-tertiary)]">Schedule events</span>
          </div>
        </Link>
      </div>

      {/* Recent Pages */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[13px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">Recent Pages</h2>
          <button
            onClick={handleCreateNote}
            className="flex items-center gap-1 text-[12px] text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)] transition-colors font-medium"
          >
            <Plus size={14} />
            New
          </button>
        </div>

        {recentNotes.length === 0 ? (
          <EmptyState
            icon={<FileText size={22} />}
            title="No pages yet"
            description="Create your first page to get started"
            action={
              <button
                onClick={handleCreateNote}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--accent-primary)] text-white text-[12px] font-medium rounded-[var(--radius-md)] shadow-[var(--shadow-sm)] hover:bg-[var(--accent-primary-hover)] transition-colors"
              >
                <Plus size={14} />
                Create Page
              </button>
            }
          />
        ) : (
          <div className="space-y-0.5">
            {recentNotes.map((note) => (
              <Link
                key={note.id}
                href={`/${workspaceId}/notes/${note.id}`}
                className="flex items-center gap-3 px-3 py-2.5 rounded-[var(--radius-lg)] hover:bg-[var(--bg-secondary)]/60 transition-colors group"
                onMouseEnter={() => setHoveredNote(note.id)}
                onMouseLeave={() => setHoveredNote(null)}
              >
                <div className="w-8 h-8 rounded-[var(--radius-md)] bg-[var(--bg-secondary)] border border-[var(--border-primary)] flex items-center justify-center text-[var(--text-tertiary)] flex-shrink-0">
                  {iconMap[note.icon] || <FileText size={16} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                      {note.title}
                    </span>
                    {note.isFavorite && (
                      <Star size={12} style={{ color: "var(--accent-primary)" }} className="fill-current flex-shrink-0" />
                    )}
                  </div>
                  <span className="text-[11px] text-[var(--text-tertiary)]">
                    {formatRelativeTime(note.updatedAt)}
                  </span>
                </div>
                {note.tags.length > 0 && (
                  <div className="hidden sm:flex items-center gap-1">
                    {note.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-medium px-1.5 py-0.5 rounded-[5px]"
                        style={{ background: "var(--accent-primary-wash)", color: "var(--accent-primary)" }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <ArrowRight
                  size={14}
                  className={cn(
                    "text-[var(--text-tertiary)] transition-opacity",
                    hoveredNote === note.id ? "opacity-100" : "opacity-0"
                  )}
                />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
