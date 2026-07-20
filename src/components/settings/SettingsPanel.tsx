"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Bell, Moon, Sun, Monitor } from "lucide-react";

export function SettingsPanel() {
  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState("en");

  return (
    <div className="space-y-8">
      {/* Appearance */}
      <section>
        <h3 className="text-[15px] font-semibold text-[var(--text-primary)] mb-1">Appearance</h3>
        <p className="text-[13px] text-[var(--text-tertiary)] mb-4">Customize the look and feel</p>

        <div>
          <label className="text-[12px] font-medium text-[var(--text-secondary)] mb-2 block">Theme</label>
          <div className="grid grid-cols-3 gap-2">
            {(["light", "dark", "system"] as const).map((t) => {
              const icons = { light: Sun, dark: Moon, system: Monitor };
              const Icon = icons[t];
              return (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={cn(
                    "flex flex-col items-center gap-2 p-4 rounded-lg border transition-all",
                    theme === t
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/5"
                      : "border-[var(--border-primary)] hover:border-[var(--border-secondary)]"
                  )}
                >
                  <Icon size={18} className={theme === t ? "text-[var(--accent-primary)]" : "text-[var(--text-tertiary)]"} />
                  <span className="text-[12px] font-medium capitalize text-[var(--text-primary)]">{t}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section>
        <h3 className="text-[15px] font-semibold text-[var(--text-primary)] mb-1">Notifications</h3>
        <p className="text-[13px] text-[var(--text-tertiary)] mb-4">Manage notification preferences</p>

        <div className="space-y-3">
          <label className="flex items-center justify-between p-3 bg-[var(--bg-secondary)]/50 rounded-lg cursor-pointer">
            <div className="flex items-center gap-3">
              <Bell size={16} className="text-[var(--text-tertiary)]" />
              <div>
                <span className="text-[13px] font-medium text-[var(--text-primary)] block">Push notifications</span>
                <span className="text-[11px] text-[var(--text-tertiary)]">Get notified about updates</span>
              </div>
            </div>
            <div
              className={cn(
                "w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer",
                notifications ? "bg-[var(--accent-primary)]" : "bg-[var(--border-secondary)]"
              )}
              onClick={() => setNotifications(!notifications)}
            >
              <div
                className={cn(
                  "w-4 h-4 rounded-full bg-white transition-transform",
                  notifications && "translate-x-5"
                )}
              />
            </div>
          </label>
        </div>
      </section>

      {/* Language */}
      <section>
        <h3 className="text-[15px] font-semibold text-[var(--text-primary)] mb-1">Language & Region</h3>
        <p className="text-[13px] text-[var(--text-tertiary)] mb-4">Set your language and regional preferences</p>

        <div>
          <label className="text-[12px] font-medium text-[var(--text-secondary)] mb-1 block">Language</label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full px-3 py-2 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-md text-[13px] outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
          >
            <option value="en">English</option>
            <option value="es">Español</option>
            <option value="fr">Français</option>
            <option value="de">Deutsch</option>
            <option value="ja">日本語</option>
          </select>
        </div>
      </section>

      {/* About */}
      <section>
        <h3 className="text-[15px] font-semibold text-[var(--text-primary)] mb-1">About</h3>
        <div className="bg-[var(--bg-secondary)]/50 rounded-lg p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-[var(--text-secondary)]">Version</span>
            <span className="text-[13px] font-mono text-[var(--text-primary)]">0.1.0</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[13px] text-[var(--text-secondary)]">Build</span>
            <span className="text-[13px] font-mono text-[var(--text-primary)]">2025.07.20</span>
          </div>
        </div>
      </section>
    </div>
  );
}
