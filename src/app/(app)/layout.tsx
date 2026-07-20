"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { BottomNav } from "@/components/layout/BottomNav";
import { useAppStore } from "@/lib/store";
import { WORKSPACES, type WorkspaceId } from "@/lib/types";
import { cn } from "@/lib/utils";

const ACCENT_HOVER: Record<WorkspaceId, string> = {
  life: "#A8502E",
  work: "#3E4C66",
};

const ACCENT_WASH: Record<WorkspaceId, string> = {
  life: "#F3DDCB",
  work: "#DCE2ED",
};

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { sidebarOpen, activeWorkspace } = useAppStore();
  const workspace = WORKSPACES.find((w) => w.id === activeWorkspace) ?? WORKSPACES[0];

  return (
    <div
      className="h-screen flex flex-col bg-[var(--bg-primary)]"
      style={
        {
          "--accent-primary": workspace.color,
          "--accent-primary-hover": ACCENT_HOVER[workspace.id],
          "--accent-primary-wash": ACCENT_WASH[workspace.id],
        } as React.CSSProperties
      }
    >
      <Sidebar />
      <Header />
      <CommandPalette />

      <main
        className={cn(
          "sb-main flex-1 overflow-auto transition-all duration-200",
          sidebarOpen ? "ml-[264px]" : "ml-0"
        )}
        style={{ marginTop: "var(--header-height)" }}
      >
        <div className="h-full">{children}</div>
      </main>

      <BottomNav />
    </div>
  );
}
