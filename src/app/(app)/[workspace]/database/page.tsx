"use client";

import { useParams } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { useEffect } from "react";
import type { WorkspaceId } from "@/lib/types";
import { Database } from "lucide-react";

export default function DatabaseListPage() {
  const params = useParams();
  const workspaceId = params.workspace as WorkspaceId;
  const { databases, setActiveWorkspace } = useAppStore();

  useEffect(() => {
    setActiveWorkspace(workspaceId);
  }, [workspaceId, setActiveWorkspace]);

  const workspaceDatabases = databases.filter((d) => d.workspaceId === workspaceId);

  if (workspaceDatabases.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20">
        <Database size={40} className="text-[var(--text-tertiary)] mb-4" />
        <h2 className="text-[16px] font-medium text-[var(--text-primary)] mb-2">No databases yet</h2>
        <p className="text-[13px] text-[var(--text-tertiary)]">Create a database from the sidebar</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-[var(--font-serif)] text-[var(--text-primary)] mb-6">Databases</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {workspaceDatabases.map((db) => (
          <a
            key={db.id}
            href={`/${workspaceId}/database/${db.id}`}
            className="flex items-center gap-3 p-4 bg-[var(--bg-elevated)] border border-[var(--border-primary)] rounded-[10px] hover:shadow-[var(--shadow-md)] transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-[var(--bg-secondary)] flex items-center justify-center text-[var(--text-tertiary)]">
              <Database size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[14px] font-medium text-[var(--text-primary)] block truncate group-hover:text-[var(--accent-primary)] transition-colors">
                {db.title}
              </span>
              <span className="text-[12px] text-[var(--text-tertiary)]">
                {db.rows.length} items · {db.properties.length} properties
              </span>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
