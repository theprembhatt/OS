"use client";

import { useState } from "react";
import { useAppStore } from "@/lib/store";
import { cn, getInitials } from "@/lib/utils";
import { WORKSPACES, type TeamMember } from "@/lib/types";
import { UserPlus, Shield, Edit3, Eye, Crown, Mail, MoreHorizontal } from "lucide-react";
import { Modal } from "@/components/ui/Modal";

const roleConfig = {
  owner: { icon: Crown, label: "Owner", color: "#D4A843", description: "Full access, billing, and admin" },
  admin: { icon: Shield, label: "Admin", color: "#5A9E6F", description: "Can manage members and settings" },
  editor: { icon: Edit3, label: "Editor", color: "#5BBAD1", description: "Can create and edit content" },
  viewer: { icon: Eye, label: "Viewer", color: "#9B9B91", description: "Can view content only" },
};

export function TeamSettings() {
  const { teamMembers, activeWorkspace } = useAppStore();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<TeamMember["role"]>("editor");

  const workspace = WORKSPACES.find((w) => w.id === activeWorkspace) ?? WORKSPACES[0];
  const workspaceTeam = teamMembers.filter((m) => m.workspaceId === activeWorkspace);

  const handleInvite = () => {
    if (inviteEmail) {
      setInviteEmail("");
      setShowInviteModal(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">Team Members</h3>
          <p className="text-[13px] text-[var(--text-tertiary)] mt-0.5">
            Who has access to your {workspace.name} workspace
          </p>
        </div>
        <button
          onClick={() => setShowInviteModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--accent-primary)] text-white text-[12px] font-medium rounded-lg hover:bg-[var(--accent-primary-hover)] transition-colors"
        >
          <UserPlus size={14} />
          Invite
        </button>
      </div>

      {workspaceTeam.length === 0 && (
        <p className="text-[13px] text-[var(--text-faint)] mb-2">
          Personal workspace — just you for now.
        </p>
      )}

      <div className="space-y-1">
        {workspaceTeam.map((member) => {
          const config = roleConfig[member.role];
          const RoleIcon = config.icon;

          return (
            <div
              key={member.id}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-[var(--bg-secondary)]/50 transition-colors group"
            >
              <div className="w-8 h-8 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-[12px] font-semibold text-[var(--text-secondary)]">
                {member.avatar ? (
                  <img src={member.avatar} alt={member.name} className="w-full h-full rounded-full" />
                ) : (
                  getInitials(member.name)
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-[var(--text-primary)]">{member.name}</span>
                  {member.role === "owner" && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#D4A843]/10 text-[#D4A843] font-medium">
                      You
                    </span>
                  )}
                </div>
                <span className="text-[12px] text-[var(--text-tertiary)]">{member.email}</span>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <RoleIcon size={13} style={{ color: config.color }} />
                  <span className="text-[12px] font-medium" style={{ color: config.color }}>
                    {config.label}
                  </span>
                </div>
                {member.role !== "owner" && (
                  <button className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-[var(--bg-secondary)] transition-all">
                    <MoreHorizontal size={14} className="text-[var(--text-tertiary)]" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal isOpen={showInviteModal} onClose={() => setShowInviteModal(false)} title="Invite Team Member">
        <div className="p-5 space-y-4">
          <div>
            <label className="text-[12px] font-medium text-[var(--text-secondary)] mb-1 block">
              Email address
            </label>
            <div className="flex items-center gap-2">
              <Mail size={14} className="text-[var(--text-tertiary)]" />
              <input
                autoFocus
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@example.com"
                className="flex-1 px-2.5 py-1.5 bg-[var(--bg-secondary)] border border-[var(--border-primary)] rounded-md text-[13px] outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20"
                onKeyDown={(e) => e.key === "Enter" && handleInvite()}
              />
            </div>
          </div>

          <div>
            <label className="text-[12px] font-medium text-[var(--text-secondary)] mb-2 block">
              Role
            </label>
            <div className="space-y-1.5">
              {(Object.entries(roleConfig) as [TeamMember["role"], typeof roleConfig.owner][]).map(
                ([role, config]) => {
                  const Icon = config.icon;
                  return (
                    <button
                      key={role}
                      onClick={() => setInviteRole(role)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-colors text-left",
                        inviteRole === role
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/5"
                          : "border-[var(--border-primary)] hover:border-[var(--border-secondary)]"
                      )}
                    >
                      <Icon size={16} style={{ color: config.color }} />
                      <div>
                        <div className="text-[13px] font-medium text-[var(--text-primary)]">{config.label}</div>
                        <div className="text-[11px] text-[var(--text-tertiary)]">{config.description}</div>
                      </div>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={() => setShowInviteModal(false)}
              className="px-3 py-1.5 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleInvite}
              disabled={!inviteEmail}
              className="px-4 py-1.5 text-[13px] font-medium bg-[var(--accent-primary)] text-white rounded-md hover:bg-[var(--accent-primary-hover)] disabled:opacity-50 transition-colors"
            >
              Send Invite
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
