"use client";

import { useState, useRef } from "react";
import { useAppStore } from "@/lib/store";
import { cn, formatDate } from "@/lib/utils";
import type { Database, DatabaseRow, Property, PropertyValue } from "@/lib/types";
import {
  Plus,
  Trash2,
  MoreHorizontal,
  X,
  Check,
  Calendar,
  Hash,
  Type,
  ToggleLeft,
  Link2,
  Mail,
} from "lucide-react";

interface TableViewProps {
  database: Database;
}

function CellEditor({
  value,
  property,
  onChange,
  onClose,
}: {
  value: PropertyValue;
  property: Property;
  onChange: (val: PropertyValue) => void;
  onClose: () => void;
}) {
  const localRef = useRef(value);

  if (property.type === "text" || property.type === "url" || property.type === "email") {
    return (
      <input
        autoFocus
        defaultValue={(value as string) || ""}
        onChange={(e) => { localRef.current = e.target.value; }}
        onBlur={() => {
          onChange(localRef.current);
          onClose();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onChange(localRef.current);
            onClose();
          }
          if (e.key === "Escape") onClose();
        }}
        className="w-full px-2 py-1 bg-transparent text-[13px] outline-none"
        type={property.type === "url" ? "url" : property.type === "email" ? "email" : "text"}
      />
    );
  }

  if (property.type === "number") {
    return (
      <input
        autoFocus
        type="number"
        defaultValue={(value as number) || ""}
        onChange={(e) => { localRef.current = parseFloat(e.target.value) || 0; }}
        onBlur={() => {
          onChange(localRef.current);
          onClose();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onChange(localRef.current);
            onClose();
          }
          if (e.key === "Escape") onClose();
        }}
        className="w-full px-2 py-1 bg-transparent text-[13px] outline-none"
      />
    );
  }

  if (property.type === "date") {
    return (
      <input
        autoFocus
        type="date"
        defaultValue={(value as string) || ""}
        onChange={(e) => { localRef.current = e.target.value; }}
        onBlur={() => {
          onChange(localRef.current);
          onClose();
        }}
        className="w-full px-2 py-1 bg-transparent text-[13px] outline-none"
      />
    );
  }

  if (property.type === "select" && property.options) {
    return (
      <div className="absolute top-full left-0 mt-1 w-48 bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-lg shadow-[var(--shadow-lg)] z-50 p-1 animate-scale-in">
        {property.options.map((opt) => (
          <button
            key={opt.id}
            onClick={() => {
              onChange(opt.name);
              onClose();
            }}
            className={cn(
              "w-full flex items-center gap-2 px-2 py-1.5 rounded text-[13px] text-left transition-colors",
              value === opt.name
                ? "bg-[var(--bg-secondary)]"
                : "hover:bg-[var(--bg-secondary)]"
            )}
          >
            <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: opt.color }} />
            {opt.name}
          </button>
        ))}
      </div>
    );
  }

  if (property.type === "multi_select" && property.options) {
    const selected = (value as string[]) || [];
    return (
      <div className="absolute top-full left-0 mt-1 w-48 bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-lg shadow-[var(--shadow-lg)] z-50 p-1 animate-scale-in">
        {property.options.map((opt) => (
          <button
            key={opt.id}
            onClick={() => {
              const newVal = selected.includes(opt.name)
                ? selected.filter((s) => s !== opt.name)
                : [...selected, opt.name];
              onChange(newVal);
            }}
            className={cn(
              "w-full flex items-center gap-2 px-2 py-1.5 rounded text-[13px] text-left transition-colors",
              "hover:bg-[var(--bg-secondary)]"
            )}
          >
            <div
              className={cn(
                "w-3.5 h-3.5 rounded flex items-center justify-center border",
                selected.includes(opt.name)
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]"
                  : "border-[var(--border-secondary)]"
              )}
            >
              {selected.includes(opt.name) && <Check size={10} className="text-white" />}
            </div>
            <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: opt.color }} />
            {opt.name}
          </button>
        ))}
      </div>
    );
  }

  if (property.type === "checkbox") {
    return (
      <div className="px-2 py-1">
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => {
            onChange(e.target.checked);
            onClose();
          }}
          className="w-4 h-4 accent-[var(--accent-primary)]"
          autoFocus
        />
      </div>
    );
  }

  return null;
}

function PropertyTag({ value, color }: { value: string; color?: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[12px] font-medium"
      style={{
        background: color ? `${color}22` : "var(--bg-tertiary)",
        color: color || "var(--text-secondary)",
      }}
    >
      {value}
    </span>
  );
}

export function TableView({ database }: TableViewProps) {
  const { updateDatabaseRow, addDatabaseRow, deleteDatabaseRow, addDatabaseProperty, deleteDatabaseProperty } = useAppStore();
  const [editingCell, setEditingCell] = useState<string | null>(null);
  const [showColumnMenu, setShowColumnMenu] = useState<string | null>(null);
  const [newPropName, setNewPropName] = useState("");
  const [showNewProp, setShowNewProp] = useState(false);

  const handleCellClick = (rowId: string, propId: string) => {
    setEditingCell(`${rowId}-${propId}`);
  };

  const handleCellChange = (rowId: string, propId: string, value: PropertyValue) => {
    updateDatabaseRow(database.id, rowId, { [propId]: value });
  };

  const handleAddRow = () => {
    addDatabaseRow(database.id);
  };

  const handleAddProperty = () => {
    if (newPropName.trim()) {
      addDatabaseProperty(database.id, {
        name: newPropName.trim(),
        type: "text",
      });
      setNewPropName("");
      setShowNewProp(false);
    }
  };

  const getPropertyValue = (row: DatabaseRow, propId: string): PropertyValue => {
    return row.properties[propId] ?? "";
  };

  const renderCellValue = (value: PropertyValue, property: Property) => {
    if (value === null || value === undefined || value === "") {
      return <span className="text-[var(--text-tertiary)]">—</span>;
    }

    if (property.type === "checkbox") {
      return value ? (
        <div className="w-4 h-4 rounded-[5px] bg-[var(--accent-primary)] flex items-center justify-center">
          <Check size={10} className="text-white" />
        </div>
      ) : (
        <div className="w-4 h-4 rounded-[5px] border-[1.5px] border-[var(--border-secondary)]" />
      );
    }

    if (property.type === "select" && property.options) {
      const opt = property.options.find((o) => o.name === value);
      return opt ? <PropertyTag value={opt.name} color={opt.color} /> : <span>{value as string}</span>;
    }

    if (property.type === "multi_select" && property.options) {
      const values = (value as string[]) || [];
      return (
        <div className="flex items-center gap-1 flex-wrap">
          {values.map((v) => {
            const opt = property.options?.find((o) => o.name === v);
            return <PropertyTag key={v} value={v} color={opt?.color} />;
          })}
        </div>
      );
    }

    if (property.type === "date") {
      return <span className="text-[13px]">{formatDate(value as string)}</span>;
    }

    if (property.type === "number") {
      return <span className="font-mono text-[13px]">{value}</span>;
    }

    if (property.type === "url") {
      return (
        <a
          href={value as string}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--accent-primary)] hover:underline text-[13px]"
          onClick={(e) => e.stopPropagation()}
        >
          {value as string}
        </a>
      );
    }

    return <span className="text-[13px]">{value as string}</span>;
  };

  const getPropertyIcon = (type: Property["type"]) => {
    switch (type) {
      case "text": return <Type size={12} />;
      case "number": return <Hash size={12} />;
      case "date": return <Calendar size={12} />;
      case "checkbox": return <ToggleLeft size={12} />;
      case "url": return <Link2 size={12} />;
      case "email": return <Mail size={12} />;
      default: return <Type size={12} />;
    }
  };

  return (
    <div className="overflow-x-auto border border-[var(--border-primary)] rounded-[10px] bg-white">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-[var(--border-primary)]">
            <th className="w-10 px-2 py-2 text-left">
              <span className="text-[11px] text-[var(--text-tertiary)]">#</span>
            </th>
            {database.properties.map((prop) => (
              <th
                key={prop.id}
                className="px-3 py-2 text-left group relative"
              >
                <div className="flex items-center gap-1.5">
                  {getPropertyIcon(prop.type)}
                  <span className="text-[12px] font-medium text-[var(--text-secondary)]">
                    {prop.name}
                  </span>
                  <button
                    onClick={() => setShowColumnMenu(showColumnMenu === prop.id ? null : prop.id)}
                    className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-[var(--bg-tertiary)] transition-all"
                  >
                    <MoreHorizontal size={12} className="text-[var(--text-tertiary)]" />
                  </button>
                </div>
                {showColumnMenu === prop.id && (
                  <div className="absolute top-full left-0 mt-1 w-40 bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-[var(--radius-lg)] shadow-[var(--shadow-lg)] z-50 p-1 animate-scale-in">
                    <button
                      onClick={() => {
                        deleteDatabaseProperty(database.id, prop.id);
                        setShowColumnMenu(null);
                      }}
                      className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-[13px] text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                )}
              </th>
            ))}
            <th className="w-10 px-2 py-2">
              {showNewProp ? (
                <div className="flex items-center gap-1 animate-slide-in">
                  <input
                    autoFocus
                    value={newPropName}
                    onChange={(e) => setNewPropName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddProperty();
                      if (e.key === "Escape") setShowNewProp(false);
                    }}
                    placeholder="Name"
                    className="w-20 px-1.5 py-0.5 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded text-[12px] outline-none"
                  />
                  <button onClick={handleAddProperty} className="text-[var(--accent-primary)]">
                    <Check size={14} />
                  </button>
                  <button onClick={() => setShowNewProp(false)} className="text-[var(--text-tertiary)]">
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowNewProp(true)}
                  className="p-1 rounded hover:bg-[var(--bg-secondary)] text-[var(--text-tertiary)] transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Plus size={14} />
                </button>
              )}
            </th>
          </tr>
        </thead>
        <tbody>
          {database.rows.map((row, idx) => (
            <tr
              key={row.id}
              className="border-b border-[var(--border-subtle)] hover:bg-[var(--bg-secondary)]/30 transition-colors"
            >
              <td className="px-2 py-1.5">
                <span className="text-[11px] text-[var(--text-tertiary)] font-mono">{idx + 1}</span>
              </td>
              {database.properties.map((prop) => {
                const cellKey = `${row.id}-${prop.id}`;
                const isEditing = editingCell === cellKey;
                const value = getPropertyValue(row, prop.id);

                return (
                  <td
                    key={prop.id}
                    className={cn(
                      "px-3 py-1.5 cursor-pointer min-w-[120px] transition-colors",
                      isEditing && "bg-[var(--bg-elevated)] ring-1 ring-[var(--accent-primary)]/30"
                    )}
                    onClick={() => !isEditing && handleCellClick(row.id, prop.id)}
                  >
                    {isEditing ? (
                      <CellEditor
                        value={value}
                        property={prop}
                        onChange={(val) => handleCellChange(row.id, prop.id, val)}
                        onClose={() => setEditingCell(null)}
                      />
                    ) : (
                      <div className="min-h-[24px] flex items-center">
                        {renderCellValue(value, prop)}
                      </div>
                    )}
                  </td>
                );
              })}
              <td className="px-2 py-1.5">
                <button
                  onClick={() => deleteDatabaseRow(database.id, row.id)}
                  className="p-0.5 rounded hover:bg-red-50 text-[var(--text-tertiary)] hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={12} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button
        onClick={handleAddRow}
        className="flex items-center gap-2 px-3 py-2 text-[13px] text-[var(--text-tertiary)] hover:bg-[var(--bg-secondary)]/50 w-full transition-colors mt-1"
      >
        <Plus size={14} />
        New
      </button>
    </div>
  );
}
