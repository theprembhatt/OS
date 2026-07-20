"use client";

import { useAppStore } from "@/lib/store";
import { Plus, MoreHorizontal } from "lucide-react";
import type { Database } from "@/lib/types";

interface BoardViewProps {
  database: Database;
}

export function BoardView({ database }: BoardViewProps) {
  const { updateDatabaseRow, addDatabaseRow } = useAppStore();

  const statusProp = database.properties.find((p) => p.name === "Status");
  const titleProp = database.properties.find((p) => p.name === "Title");
  const priorityProp = database.properties.find((p) => p.name === "Priority");
  const dateProp = database.properties.find((p) => p.name === "Due Date");

  if (!statusProp || !statusProp.options || !titleProp) return null;

  const columns = statusProp.options;

  const getColumnRows = (statusName: string) => {
    return database.rows.filter(
      (row) => row.properties[statusProp.id] === statusName
    );
  };

  const handleAddToColumn = (statusName: string) => {
    const row = addDatabaseRow(database.id);
    updateDatabaseRow(database.id, row.id, {
      [titleProp.id]: "New Item",
      [statusProp.id]: statusName,
    });
  };

  const handleDrop = (rowId: string, newStatus: string) => {
    updateDatabaseRow(database.id, rowId, {
      [statusProp.id]: newStatus,
    });
  };

  const getStatusColor = (statusName: string) => {
    const opt = statusProp.options?.find((o) => o.name === statusName);
    return opt?.color || "#9B9B91";
  };

  const getPriorityColor = (priorityName: string) => {
    if (!priorityProp) return undefined;
    const opt = priorityProp.options?.find((o) => o.name === priorityName);
    return opt?.color;
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 px-1">
      {columns.map((column) => {
        const rows = getColumnRows(column.name);
        return (
          <div
            key={column.id}
            className="flex-shrink-0 w-64 bg-[var(--bg-secondary)] rounded-[10px] p-3"
          >
            <div className="flex items-center gap-2 mb-2.5 px-0.5">
              <div
                className="w-2 h-2 rounded-full"
                style={{ background: getStatusColor(column.name) }}
              />
              <span className="text-[13px] font-semibold text-[var(--text-primary)]">
                {column.name}
              </span>
              <span className="text-[12px] text-[var(--text-faint)] font-normal">
                {rows.length}
              </span>
            </div>

            <div className="space-y-2 min-h-[100px]">
              {rows.map((row) => {
                const title = row.properties[titleProp.id] as string;
                const priority = priorityProp ? (row.properties[priorityProp.id] as string) : null;
                const dueDate = dateProp ? (row.properties[dateProp.id] as string) : null;

                return (
                  <div
                    key={row.id}
                    draggable
                    onDragEnd={(e) => {
                      const data = e.dataTransfer.getData("text/plain");
                      if (data) {
                        try {
                          const parsed = JSON.parse(data);
                          if (parsed.rowId && parsed.databaseId === database.id) {
                            handleDrop(parsed.rowId, column.name);
                          }
                        } catch {}
                      }
                    }}
                    className="bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-[var(--radius-lg)] shadow-[var(--shadow-sm)] p-3 cursor-grab active:cursor-grabbing hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13px] font-medium text-[var(--text-primary)] leading-snug">
                        {title || "Untitled"}
                      </p>
                      <button className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-[var(--bg-secondary)] transition-all">
                        <MoreHorizontal size={14} className="text-[var(--text-tertiary)]" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {priority && (
                        <span
                          className="text-[11px] font-medium px-1.5 py-0.5 rounded"
                          style={{
                            background: `${getPriorityColor(priority) || "#9B9B91"}18`,
                            color: getPriorityColor(priority) || "#9B9B91",
                          }}
                        >
                          {priority}
                        </span>
                      )}
                      {dueDate && (
                        <span className="text-[11px] text-[var(--text-tertiary)]">
                          {new Date(dueDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => handleAddToColumn(column.name)}
              className="flex items-center gap-1.5 px-2 py-1.5 text-[13px] text-[var(--text-tertiary)] hover:bg-[var(--bg-secondary)] rounded-md w-full mt-2 transition-colors"
            >
              <Plus size={14} />
              Add
            </button>
          </div>
        );
      })}
    </div>
  );
}
