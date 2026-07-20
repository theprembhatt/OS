"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { WorkspaceId, DatabaseViewType } from "@/lib/types";
import { TableView } from "@/components/database/TableView";
import { BoardView } from "@/components/database/BoardView";
import { ListView } from "@/components/database/ListView";
import { Plus, Table2, LayoutGrid, List, Calendar, MoreHorizontal, Trash2, Database } from "lucide-react";
import { useState, useEffect } from "react";

const viewIcons: Record<DatabaseViewType, React.ReactNode> = {
  table: <Table2 size={13} />,
  board: <LayoutGrid size={13} />,
  list: <List size={13} />,
  calendar: <Calendar size={13} />,
};

export default function DatabaseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = params.workspace as WorkspaceId;
  const databaseId = params.id as string;
  const { databases, updateDatabase, deleteDatabase, addDatabaseView } = useAppStore();
  const [activeView, setActiveView] = useState<string>("view-table");
  const [showMenu, setShowMenu] = useState(false);

  // Reset the selected view whenever the user navigates to a different database.
  const [prevDatabaseId, setPrevDatabaseId] = useState(databaseId);
  if (databaseId !== prevDatabaseId) {
    setPrevDatabaseId(databaseId);
    setActiveView("view-table");
  }

  useEffect(() => {
    useAppStore.getState().setActiveWorkspace(workspaceId);
  }, [workspaceId]);

  const workspaceDatabases = databases.filter((d) => d.workspaceId === workspaceId);
  const database = databases.find((d) => d.id === databaseId);

  if (!database) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-20">
        <Database size={40} className="text-[var(--text-tertiary)] mb-4" />
        <h2 className="text-[16px] font-medium text-[var(--text-primary)] mb-2">Database not found</h2>
        <p className="text-[13px] text-[var(--text-tertiary)] mb-4">This database may have been deleted</p>
        <button
          onClick={() => router.push(`/${workspaceId}/database`)}
          className="px-3 py-1.5 bg-[var(--bg-secondary)] text-[var(--text-primary)] text-[13px] rounded-md border border-[var(--border-primary)]"
        >
          Go back
        </button>
      </div>
    );
  }

  const currentView = database.views.find((v) => v.id === activeView) || database.views[0];

  const renderView = () => {
    if (!currentView) return null;
    switch (currentView.type) {
      case "table":
        return <TableView database={database} />;
      case "board":
        return <BoardView database={database} />;
      case "list":
        return <ListView database={database} />;
      default:
        return <TableView database={database} />;
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Database switcher */}
      {workspaceDatabases.length > 1 && (
        <div className="px-6 pt-4 flex items-center gap-1.5 flex-wrap">
          {workspaceDatabases.map((db) => {
            const active = db.id === databaseId;
            return (
              <Link
                key={db.id}
                href={`/${workspaceId}/database/${db.id}`}
                className={cn(
                  "flex items-center gap-1.5 rounded-[8px] px-3 py-1.5 text-[13px] font-medium border transition-colors",
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary-wash)] text-[var(--accent-primary)]"
                    : "border-[var(--border-primary)] bg-white text-[var(--text-secondary)] hover:border-[var(--border-secondary)]"
                )}
              >
                <Database size={13} />
                {db.title}
              </Link>
            );
          })}
        </div>
      )}

      {/* Header */}
      <div className="px-6 pt-4 pb-2">
        <div className="flex items-center justify-between mb-3 gap-3 flex-wrap">
          <input
            value={database.title}
            onChange={(e) => updateDatabase(databaseId, { title: e.target.value })}
            placeholder="Untitled Database"
            className="flex-1 min-w-[160px] text-[24px] font-[var(--font-serif)] text-[var(--text-primary)] bg-transparent outline-none placeholder:text-[var(--text-tertiary)]"
          />

          <div className="flex items-center gap-2">
            <div className="flex bg-[var(--bg-tertiary)] rounded-[8px] p-[3px] gap-0.5">
              {database.views.map((view) => (
                <button
                  key={view.id}
                  onClick={() => setActiveView(view.id)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-[6px] px-3 py-1 text-[12.5px] font-semibold transition-colors",
                    currentView?.id === view.id
                      ? "bg-white shadow-sm text-[var(--accent-primary)]"
                      : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
                  )}
                >
                  {viewIcons[view.type]}
                  {view.name}
                </button>
              ))}
              <button
                onClick={() => {
                  const viewTypes: DatabaseViewType[] = ["table", "board", "list"];
                  const usedTypes = database.views.map((v) => v.type);
                  const available = viewTypes.find((t) => !usedTypes.includes(t)) || "table";
                  addDatabaseView(databaseId, {
                    name: `View ${database.views.length + 1}`,
                    type: available,
                    filters: [],
                    sorts: [],
                    groupBy: null,
                  });
                }}
                className="p-1.5 rounded-[6px] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
              >
                <Plus size={13} />
              </button>
            </div>

            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1.5 rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-secondary)] transition-colors"
              >
                <MoreHorizontal size={16} />
              </button>
              {showMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-[var(--border-primary)] rounded-lg shadow-[var(--shadow-lg)] z-50 p-1 animate-scale-in">
                    <button
                      onClick={() => {
                        deleteDatabase(databaseId);
                        router.push(`/${workspaceId}/database`);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded text-[13px] text-red-500 hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto px-6 py-3">
        {renderView()}
      </div>
    </div>
  );
}
