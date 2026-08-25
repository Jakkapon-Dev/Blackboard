'use client';

import React, { useState } from 'react';
import { ActivityLogWithUser } from '@/lib/types';
import { User, Workspace } from '@prisma/client';
import { ActivityTimeline } from '@/components/activity/activity-timeline';
import { History, Filter, Search, Shield, User as UserIcon, Calendar, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface ActivityClientProps {
  initialLogs: ActivityLogWithUser[];
  users: User[];
  workspace: Workspace;
}

export function ActivityClient({ initialLogs, users, workspace }: ActivityClientProps) {
  const [selectedUser, setSelectedUser] = useState<string>('ALL');
  const [selectedAction, setSelectedAction] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredLogs = initialLogs.filter((log) => {
    if (selectedUser !== 'ALL' && log.userId !== selectedUser) return false;
    if (selectedAction !== 'ALL' && log.action !== selectedAction) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = log.entityTitle.toLowerCase().includes(q);
      const matchUser = log.user?.name.toLowerCase().includes(q);
      if (!matchTitle && !matchUser) return false;
    }
    return true;
  });

  return (
    <div className="flex-1 flex flex-col h-full bg-[#080d1a] overflow-y-auto">
      {/* Page Header */}
      <div className="p-8 border-b border-slate-800/80 bg-slate-950/60">
        <div className="max-w-6xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-100 transition-colors"
                title="Back to Kanban Board"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-slate-100">
                    Workspace Audit & Activity Trail
                  </h1>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-semibold">
                    Relational Logs
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Complete chronological immutable record of task movements, assignments, column changes, and comments
                </p>
              </div>
            </div>

            {/* Quick Stat Pill */}
            <div className="px-4 py-2 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-3 text-xs">
              <History className="w-4 h-4 text-blue-400" />
              <div>
                <p className="text-slate-400 text-[10px]">Total Recorded Actions</p>
                <p className="text-slate-100 font-bold">{initialLogs.length} Events</p>
              </div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search audit records..."
                className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 outline-none focus:border-blue-500"
              />
            </div>

            {/* User Filter */}
            <div className="relative">
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-blue-500"
              >
                <option value="ALL">All Team Members ({users.length})</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            {/* Action Type Filter */}
            <div className="relative">
              <select
                value={selectedAction}
                onChange={(e) => setSelectedAction(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 outline-none focus:border-blue-500"
              >
                <option value="ALL">All Action Types</option>
                <option value="MOVE_TASK">MOVE_TASK (Column Transitions)</option>
                <option value="CREATE_TASK">CREATE_TASK (New Cards)</option>
                <option value="ASSIGN_TASK">ASSIGN_TASK (Reassignments)</option>
                <option value="UPDATE_TASK">UPDATE_TASK (Properties Modified)</option>
                <option value="ADD_COMMENT">ADD_COMMENT (Discussions)</option>
                <option value="DELETE_TASK">DELETE_TASK (Removals)</option>
                <option value="CREATE_COLUMN">CREATE_COLUMN (Stage Additions)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Timeline Stream */}
      <div className="max-w-4xl mx-auto w-full p-8">
        <ActivityTimeline logs={filteredLogs} />
      </div>
    </div>
  );
}
