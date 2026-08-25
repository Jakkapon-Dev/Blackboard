import { getWorkspace, getAllUsers } from '@/actions/board-actions';
import { prisma } from '@/lib/prisma';
import { Sidebar } from '@/components/layout/sidebar';
import { Shield, ShieldCheck, UserCheck, Users, ArrowLeft, Mail, CheckCircle2, Lock } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function MembersPage() {
  const [workspace, users] = await Promise.all([
    getWorkspace(),
    prisma.user.findMany({
      include: {
        assignedTasks: true,
        createdTasks: true,
        activityLogs: true,
      },
    }),
  ]);

  if (!workspace) return null;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      <Sidebar workspace={workspace} />

      <div className="flex-1 flex flex-col h-full bg-[#080d1a] overflow-y-auto">
        {/* Header */}
        <div className="p-8 border-b border-slate-800/80 bg-slate-950/60">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 transition-colors"
                title="Back to Board"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-slate-100">
                    Workspace Members & Access Roles
                  </h1>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold">
                    RBAC Active
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Manage team access, project assignees, and role-based permissions
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-xl font-medium">
                {users.length} Active Members
              </span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="max-w-6xl mx-auto w-full p-8 space-y-8">
          {/* Members Table */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/40 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-200">Team Roster</h2>
              <span className="text-xs text-slate-400">Workspace: {workspace.name}</span>
            </div>

            <div className="divide-y divide-slate-800/80">
              {users.map((member) => (
                <div
                  key={member.id}
                  className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-800/30 transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-800 border border-slate-700 shrink-0">
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl}
                          alt={member.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="w-full h-full flex items-center justify-center font-bold text-slate-300 text-sm">
                          {member.name.charAt(0)}
                        </span>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-100">{member.name}</p>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                            member.role === 'ADMIN'
                              ? 'bg-purple-500/10 border-purple-500/30 text-purple-400'
                              : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                          }`}
                        >
                          {member.role}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3 text-slate-500" />
                        {member.email}
                      </p>
                    </div>
                  </div>

                  {/* Member Stats */}
                  <div className="flex items-center gap-6 text-xs text-slate-400">
                    <div className="text-center">
                      <p className="text-[10px] text-slate-500">Assigned</p>
                      <p className="font-bold text-slate-200">{member.assignedTasks.length} Tasks</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] text-slate-500">Created</p>
                      <p className="font-bold text-slate-200">{member.createdTasks.length} Tasks</p>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] text-slate-500">Audit Actions</p>
                      <p className="font-bold text-slate-200">{member.activityLogs.length} Events</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Role Permission Matrix Card */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-5 h-5 text-blue-400" />
              <h3 className="text-sm font-bold text-slate-100">Role Permission Matrix (RBAC)</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 font-semibold">Capability</th>
                    <th className="pb-3 font-semibold text-center">ADMIN</th>
                    <th className="pb-3 font-semibold text-center">MEMBER</th>
                    <th className="pb-3 font-semibold text-center">VIEWER</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  <tr>
                    <td className="py-3 font-medium">Create & Move Kanban Tasks</td>
                    <td className="py-3 text-center text-emerald-400">✓ Full</td>
                    <td className="py-3 text-center text-emerald-400">✓ Full</td>
                    <td className="py-3 text-center text-slate-600">✕ Read-only</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-medium">Create & Delete Columns / Stages</td>
                    <td className="py-3 text-center text-emerald-400">✓ Full</td>
                    <td className="py-3 text-center text-slate-600">✕ Restricted</td>
                    <td className="py-3 text-center text-slate-600">✕ Restricted</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-medium">View Activity Audit Logs & History</td>
                    <td className="py-3 text-center text-emerald-400">✓ Full</td>
                    <td className="py-3 text-center text-emerald-400">✓ Full</td>
                    <td className="py-3 text-center text-emerald-400">✓ Full</td>
                  </tr>
                  <tr>
                    <td className="py-3 font-medium">Manage Team Roles & Permissions</td>
                    <td className="py-3 text-center text-emerald-400">✓ Full</td>
                    <td className="py-3 text-center text-slate-600">✕ Restricted</td>
                    <td className="py-3 text-center text-slate-600">✕ Restricted</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
