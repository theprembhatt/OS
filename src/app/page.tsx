"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/life");
  }, [router]);

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#C1633A] flex items-center justify-center">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 2L14 8L8 14L2 8L8 2Z" fill="white" opacity="0.8"/>
          </svg>
        </div>
        <span className="text-[18px] font-semibold text-[var(--text-primary)] tracking-tight">
          Second Brain
        </span>
      </div>
    </div>
  );
}
