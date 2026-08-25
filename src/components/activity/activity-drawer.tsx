'use client';

import React, { useState } from 'react';
import { ActivityLogWithUser } from '@/lib/types';
import { ActivityTimeline } from './activity-timeline';
import { History, X, Filter } from 'lucide-react';
import { useAppStore } from '@/lib/user-store';

interface ActivityDrawerProps {
  logs: ActivityLogWithUser[];
  onSelectTask?: (taskId: string) => void;
}

export function ActivityDrawer({ logs, onSelectTask }: ActivityDrawerProps) {
  const { isActivityDrawerOpen, setActivityDrawerOpen } = useAppStore();
  const [filterAction, setFilterAction] = useState<string>('ALL');

  const filteredLogs = logs.filter((log) => {
    if (filterAction === 'ALL') return true;
    return log.action === filterAction;
  });

  if (!isActivityDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in"
        onClick={() => setActivityDrawerOpen(false)}
      />

      {/* Drawer Panel */}
      <div className="relative w-full max-w-md h-full bg-slate-950/95 border-l border-slate-800 shadow-2xl flex flex-col z-10 transition-transform duration-300 animate-in slide-in-from-right">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Board Activity Stream</h2>
              <p className="text-xs text-slate-400">Live audit log of all project actions</p>
            </div>
          </div>

          <button
            onClick={() => setActivityDrawerOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="px-6 py-3 border-b border-slate-800/60 bg-slate-900/30 flex items-center gap-1.5 overflow-x-auto">
          <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0 mr-1" />
          {[
            { id: 'ALL', label: 'All' },
            { id: 'MOVE_TASK', label: 'Moves' },
            { id: 'CREATE_TASK', label: 'Created' },
            { id: 'ASSIGN_TASK', label: 'Assignments' },
            { id: 'ADD_COMMENT', label: 'Comments' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterAction(tab.id)}
              className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors shrink-0 ${
                filterAction === tab.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Timeline Log Content */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <ActivityTimeline logs={filteredLogs} onSelectTask={onSelectTask} />
        </div>
      </div>
    </div>
  );
}
