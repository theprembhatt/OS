"use client";

import { useParams, useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { useEffect } from "react";
import { TeamSettings } from "@/components/collaboration/TeamSettings";
import { SettingsPanel } from "@/components/settings/SettingsPanel";
import { ArrowLeft } from "lucide-react";
import type { WorkspaceId } from "@/lib/types";

export default function SettingsPage() {
  const params = useParams();
  const router = useRouter();
  const workspaceId = params.workspace as WorkspaceId;
  const { setActiveWorkspace } = useAppStore();

  useEffect(() => {
    setActiveWorkspace(workspaceId);
  }, [workspaceId, setActiveWorkspace]);

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <button
        onClick={() => router.push(`/${workspaceId}`)}
        className="flex items-center gap-1.5 text-[13px] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors mb-6"
      >
        <ArrowLeft size={14} />
        Back
      </button>

      <h1 className="text-2xl font-[var(--font-serif)] text-[var(--text-primary)] mb-8">Settings</h1>

      <div className="space-y-10">
        <SettingsPanel />
        <div className="border-t border-[var(--border-primary)] pt-8">
          <TeamSettings />
        </div>
      </div>
    </div>
  );
}
