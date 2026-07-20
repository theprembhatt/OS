"use client";

import { useAppStore } from "@/lib/store";
import { cn, formatDate } from "@/lib/utils";
import { Plus, MoreHorizontal, Check } from "lucide-react";
import type { Database } from "@/lib/types";

interface ListViewProps {
  database: Database;
}

export function ListView({ database }: ListViewProps) {
  const { updateDatabaseRow, addDatabaseRow, deleteDatabaseRow } = useAppStore();

  const titleProp = database.properties.find((p) => p.name === "Title");
  const statusProp = database.properties.find((p) => p.name === "Status");
  const priorityProp = database.properties.find((p) => p.name === "Priority");
  const dateProp = database.properties.find((p) => p.name === "Due Date");
  const tagsProp = database.properties.find((p) => p.name === "Tags");

  if (!titleProp) return null;

  const getPriorityColor = (val: string) => {
    const opt = priorityProp?.options?.find((o) => o.name === val);
    return opt?.color || "#9B9B91";
  };

  const handleAddRow = () => {
    const row = addDatabaseRow(database.id);
    updateDatabaseRow(database.id, row.id, {
      [titleProp.id]: "New Item",
    });
  };

  return (
    <div className="border border-[var(--border-primary)] rounded-[10px] overflow-hidden bg-white">
      {database.rows.map((row, idx) => {
        const title = row.properties[titleProp.id] as string;
        const status = statusProp ? (row.properties[statusProp.id] as string) : null;
        const priority = priorityProp ? (row.properties[priorityProp.id] as string) : null;
        const dueDate = dateProp ? (row.properties[dateProp.id] as string) : null;
        const tags = tagsProp ? (row.properties[tagsProp.id] as string[]) : [];

        return (
          <div
            key={row.id}
            className={cn(
              "flex items-center gap-3 px-4 py-2.5 hover:bg-[var(--bg-secondary)]/50 group transition-colors",
              idx < database.rows.length - 1 && "border-b border-[var(--border-subtle)]"
            )}
          >
            <button
              onClick={() => {
                updateDatabaseRow(database.id, row.id, {
                  [statusProp?.id || ""]: status === "Completed" ? "Not Started" : "Completed",
                });
              }}
              className={cn(
                "flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors",
                status === "Completed"
                  ? "border-[var(--status-done)] bg-[var(--status-done)]"
                  : "border-[var(--border-secondary)] hover:border-[var(--text-tertiary)]"
              )}
            >
              {status === "Completed" && <Check size={10} className="text-white" />}
            </button>

            <div className="flex-1 min-w-0">
              <p
                className={cn(
                  "text-[13px] font-medium truncate",
                  status === "Completed"
                    ? "line-through text-[var(--text-tertiary)]"
                    : "text-[var(--text-primary)]"
                )}
              >
                {title || "Untitled"}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                {priority && (
                  <span
                    className="text-[11px] font-medium px-1.5 py-0.5 rounded-[5px]"
                    style={{
                      background: `${getPriorityColor(priority)}18`,
                      color: getPriorityColor(priority),
                    }}
                  >
                    {priority}
                  </span>
                )}
                {dueDate && (
                  <span className="text-[11px] text-[var(--text-tertiary)]">
                    {formatDate(dueDate)}
                  </span>
                )}
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] text-[var(--text-tertiary)] bg-[var(--bg-tertiary)] px-1.5 py-0.5 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <button
              onClick={() => deleteDatabaseRow(database.id, row.id)}
              className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-50 text-[var(--text-tertiary)] hover:text-red-500 transition-all"
            >
              <MoreHorizontal size={14} />
            </button>
          </div>
        );
      })}

      <button
        onClick={handleAddRow}
        className="flex items-center gap-2 px-4 py-2.5 text-[13px] text-[var(--text-tertiary)] hover:bg-[var(--bg-secondary)]/50 w-full border-t border-[var(--border-subtle)] transition-colors"
      >
        <Plus size={14} />
        New item
      </button>
    </div>
  );
}
