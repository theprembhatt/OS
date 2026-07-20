"use client";

import { useParams, useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { useState, useEffect } from "react";
import { RichTextEditor } from "@/components/editor/RichTextEditor";
import { cn, formatRelativeTime } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import type { WorkspaceId } from "@/lib/types";
import {
  Star,
  MoreHorizontal,
  Trash2,
  Copy,
  ArrowLeft,
  Clock,
  Hash,
  FileText,
  Sparkles,
  Sunrise,
  Map,
  Users,
  Plus,
  X,
} from "lucide-react";

const iconOptions = [
  { id: "file-text", icon: <FileText size={16} /> },
  { id: "sparkles", icon: <Sparkles size={16} /> },
  { id: "sunrise", icon: <Sunrise size={16} /> },
  { id: "map", icon: <Map size={16} /> },
  { id: "users", icon: <Users size={16} /> },
];

export default function NoteEditorPage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = params.workspace as WorkspaceId;
  const noteId = params.id as string;
  const { notes, updateNote, deleteNote } = useAppStore();
  const [showMenu, setShowMenu] = useState(false);
  const [newTag, setNewTag] = useState("");
  const [showTagInput, setShowTagInput] = useState(false);

  const note = notes.find((n) => n.id === noteId);

  useEffect(() => {
    if (noteId) {
      useAppStore.getState().setActiveWorkspace(workspaceId);
    }
  }, [noteId, workspaceId]);

  if (!note) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20">
        <FileText size={40} className="text-[var(--text-tertiary)] mb-4" />
        <h2 className="text-[16px] font-medium text-[var(--text-primary)] mb-2">Page not found</h2>
        <p className="text-[13px] text-[var(--text-tertiary)] mb-4">This page may have been deleted</p>
        <Button onClick={() => router.push(`/${workspaceId}`)}>Go back</Button>
      </div>
    );
  }

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateNote(noteId, { title: e.target.value });
  };

  const handleContentChange = (html: string) => {
    updateNote(noteId, { content: html });
  };

  const handleToggleFavorite = () => {
    updateNote(noteId, { isFavorite: !note.isFavorite });
  };

  const handleDelete = () => {
    deleteNote(noteId);
    router.push(`/${workspaceId}`);
  };

  const handleAddTag = () => {
    if (newTag.trim() && !note.tags.includes(newTag.trim())) {
      updateNote(noteId, { tags: [...note.tags, newTag.trim()] });
      setNewTag("");
    }
    setShowTagInput(false);
  };

  const handleRemoveTag = (tag: string) => {
    updateNote(noteId, { tags: note.tags.filter((t) => t !== tag) });
  };

  const handleChangeIcon = (iconId: string) => {
    updateNote(noteId, { icon: iconId });
    setShowMenu(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-6">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => router.push(`/${workspaceId}`)}
          className="flex items-center gap-1.5 text-[13px] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
        >
          <ArrowLeft size={14} />
          Pages
        </button>

        <div className="flex items-center gap-1">
          <button
            onClick={handleToggleFavorite}
            className={cn(
              "p-1.5 rounded-md transition-colors",
              note.isFavorite
                ? "text-[var(--accent-primary)] bg-[var(--accent-primary-wash)]"
                : "text-[var(--text-tertiary)] hover:bg-[var(--bg-secondary)]"
            )}
          >
            <Star size={16} fill={note.isFavorite ? "currentColor" : "none"} />
          </button>

          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1.5 rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-secondary)] transition-colors"
            >
              <MoreHorizontal size={16} />
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-lg shadow-[var(--shadow-lg)] z-50 p-1 animate-scale-in">
                <div className="px-2 py-1">
                  <span className="text-[11px] font-medium text-[var(--text-tertiary)] uppercase">Icon</span>
                </div>
                <div className="flex items-center gap-1 px-2 py-1">
                  {iconOptions.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => handleChangeIcon(opt.id)}
                      className={cn(
                        "p-1.5 rounded-md transition-colors",
                        note.icon === opt.id
                          ? "bg-[var(--bg-secondary)] text-[var(--text-primary)]"
                          : "text-[var(--text-tertiary)] hover:bg-[var(--bg-secondary)]"
                      )}
                    >
                      {opt.icon}
                    </button>
                  ))}
                </div>
                <div className="border-t border-[var(--border-primary)] mt-1 pt-1">
                  <button
                    onClick={() => {
                      const dup = useAppStore.getState().duplicateNote(noteId);
                      if (dup) router.push(`/${workspaceId}/notes/${dup.id}`);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]"
                  >
                    <Copy size={14} />
                    Duplicate
                  </button>
                  <button
                    onClick={() => {
                      handleDelete();
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-[13px] text-red-500 hover:bg-red-50"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Title */}
      <input
        value={note.title}
        onChange={handleTitleChange}
        placeholder="Untitled"
        className="w-full text-[36px] leading-[1.15] font-semibold font-[var(--font-serif)] text-[var(--text-primary)] bg-transparent outline-none placeholder:text-[var(--text-tertiary)] mb-2"
      />

      {/* Meta */}
      <div className="flex items-center gap-3 text-[11px] text-[var(--text-tertiary)] mb-6">
        <span className="flex items-center gap-1">
          <Clock size={11} />
          {formatRelativeTime(note.updatedAt)}
        </span>
      </div>

      {/* Tags */}
      <div className="flex items-center gap-1.5 flex-wrap mb-6">
        {note.tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[6px] text-[12px] font-medium group"
            style={{ background: "var(--accent-primary-wash)", color: "var(--accent-primary)" }}
          >
            <Hash size={11} />
            {tag}
            <button
              onClick={() => handleRemoveTag(tag)}
              className="opacity-0 group-hover:opacity-100 ml-0.5 hover:text-red-500 transition-all"
            >
              <X size={11} />
            </button>
          </span>
        ))}

        {showTagInput ? (
          <input
            autoFocus
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddTag();
              if (e.key === "Escape") setShowTagInput(false);
            }}
            onBlur={handleAddTag}
            placeholder="Tag name"
            className="px-2 py-0.5 bg-transparent text-[12px] text-[var(--text-primary)] outline-none w-20 placeholder:text-[var(--text-tertiary)]"
          />
        ) : (
          <button
            onClick={() => setShowTagInput(true)}
            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full border border-dashed border-[var(--border-secondary)] text-[12px] text-[var(--text-tertiary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors"
          >
            <Plus size={11} />
            Tag
          </button>
        )}
      </div>

      {/* Editor */}
      <RichTextEditor
        content={note.content}
        onChange={handleContentChange}
        placeholder="Start writing..."
      />

      {/* Click outside handler */}
      {showMenu && (
        <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
      )}
    </div>
  );
}
