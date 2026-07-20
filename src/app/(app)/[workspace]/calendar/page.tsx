"use client";

import { useParams } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { useEffect } from "react";
import { Calendar } from "@/components/calendar/Calendar";
import type { WorkspaceId } from "@/lib/types";

export default function CalendarPage() {
  const params = useParams();
  const workspaceId = params.workspace as WorkspaceId;
  const { setActiveWorkspace } = useAppStore();

  useEffect(() => {
    setActiveWorkspace(workspaceId);
  }, [workspaceId, setActiveWorkspace]);

  return (
    <div className="h-full flex flex-col px-6 py-4">
      <Calendar workspaceId={workspaceId} />
    </div>
  );
}
