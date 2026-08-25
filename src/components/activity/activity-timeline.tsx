'use client';

import React from 'react';
import { ActivityLogWithUser } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import {
  ArrowRightLeft,
  PlusCircle,
  Edit3,
  UserCheck,
  Trash2,
  MessageSquare,
  LayoutGrid,
  Layers,
  Sparkles,
} from 'lucide-react';

interface ActivityTimelineProps {
  logs: ActivityLogWithUser[];
  onSelectTask?: (taskId: string) => void;
}

export function ActivityTimeline({ logs, onSelectTask }: ActivityTimelineProps) {
  if (!logs || logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-slate-400 text-sm">
        <Sparkles className="w-8 h-8 mb-2 text-slate-500 opacity-60" />
        <p>No activity records found yet</p>
      </div>
    );
  }

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'MOVE_TASK':
        return {
          icon: <ArrowRightLeft className="w-3.5 h-3.5 text-sky-400" />,
          bg: 'bg-sky-500/10 border-sky-500/20 text-sky-400',
          label: 'Moved',
        };
      case 'CREATE_TASK':
        return {
          icon: <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />,
          bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
          label: 'Created',
        };
      case 'UPDATE_TASK':
        return {
          icon: <Edit3 className="w-3.5 h-3.5 text-amber-400" />,
          bg: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
          label: 'Updated',
        };
      case 'ASSIGN_TASK':
        return {
          icon: <UserCheck className="w-3.5 h-3.5 text-purple-400" />,
          bg: 'bg-purple-500/10 border-purple-500/20 text-purple-400',
          label: 'Assigned',
        };
      case 'ADD_COMMENT':
        return {
          icon: <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />,
          bg: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
          label: 'Commented',
        };
      case 'DELETE_TASK':
        return {
          icon: <Trash2 className="w-3.5 h-3.5 text-rose-400" />,
          bg: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
          label: 'Deleted',
        };
      default:
        return {
          icon: <Layers className="w-3.5 h-3.5 text-slate-400" />,
          bg: 'bg-slate-500/10 border-slate-500/20 text-slate-400',
          label: 'Modified',
        };
    }
  };

  return (
    <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-800/80">
      {logs.map((log) => {
        const badge = getActionBadge(log.action);
        let parsedDetails: any = null;
        try {
          if (log.details) {
            parsedDetails = JSON.parse(log.details);
          }
        } catch (e) {
          // ignore parse errors
        }

        return (
          <div key={log.id} className="relative group">
            {/* Dot / Icon indicator */}
            <div className="absolute -left-[29px] top-0.5 flex items-center justify-center w-6 h-6 rounded-full bg-slate-900 border border-slate-700 shadow-md">
              {badge.icon}
            </div>

            <div className="bg-slate-900/60 border border-slate-800/80 hover:border-slate-700/80 rounded-xl p-3.5 transition-all shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full overflow-hidden bg-slate-800 border border-slate-700 shrink-0">
                    {log.user?.avatarUrl ? (
                      <img
                        src={log.user.avatarUrl}
                        alt={log.user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[10px] flex items-center justify-center font-bold text-slate-300">
                        {log.user?.name?.charAt(0) || 'U'}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-semibold text-slate-200">
                    {log.user?.name}
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium border ${badge.bg}`}
                  >
                    {badge.label}
                  </span>
                </div>

                <span className="text-[11px] text-slate-500 whitespace-nowrap">
                  {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                </span>
              </div>

              {/* Action Details Description */}
              <div className="text-xs text-slate-300">
                {log.action === 'MOVE_TASK' && parsedDetails && (
                  <div>
                    Moved{' '}
                    <span
                      onClick={() => log.taskId && onSelectTask?.(log.taskId)}
                      className={`font-medium text-slate-100 ${
                        log.taskId ? 'hover:text-blue-400 cursor-pointer underline decoration-dotted' : ''
                      }`}
                    >
                      &quot;{log.entityTitle}&quot;
                    </span>{' '}
                    from{' '}
                    <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 text-[11px]">
                      {parsedDetails.from}
                    </span>{' '}
                    ➔{' '}
                    <span className="px-1.5 py-0.5 bg-blue-950/60 border border-blue-800/40 rounded text-blue-300 text-[11px]">
                      {parsedDetails.to}
                    </span>
                  </div>
                )}

                {log.action === 'CREATE_TASK' && (
                  <div>
                    Created task{' '}
                    <span
                      onClick={() => log.taskId && onSelectTask?.(log.taskId)}
                      className={`font-medium text-slate-100 ${
                        log.taskId ? 'hover:text-blue-400 cursor-pointer underline decoration-dotted' : ''
                      }`}
                    >
                      &quot;{log.entityTitle}&quot;
                    </span>
                    {parsedDetails?.column && (
                      <span> in <span className="text-emerald-300 font-medium">{parsedDetails.column}</span></span>
                    )}
                  </div>
                )}

                {log.action === 'ASSIGN_TASK' && parsedDetails && (
                  <div>
                    Assigned{' '}
                    <span className="font-medium text-slate-100">&quot;{log.entityTitle}&quot;</span> to{' '}
                    <span className="text-purple-300 font-medium">{parsedDetails.newAssignee}</span>
                  </div>
                )}

                {log.action === 'ADD_COMMENT' && parsedDetails && (
                  <div>
                    Commented on{' '}
                    <span className="font-medium text-slate-100">&quot;{log.entityTitle}&quot;</span>:
                    <p className="mt-1 pl-2 border-l-2 border-slate-700 text-slate-400 italic">
                      &quot;{parsedDetails.snippet}&quot;
                    </p>
                  </div>
                )}

                {log.action === 'UPDATE_TASK' && (
                  <div>
                    Updated details for{' '}
                    <span className="font-medium text-slate-100">&quot;{log.entityTitle}&quot;</span>
                  </div>
                )}

                {log.action === 'DELETE_TASK' && (
                  <div>
                    Deleted task <span className="font-medium text-rose-300 line-through">&quot;{log.entityTitle}&quot;</span>
                  </div>
                )}

                {log.action.includes('COLUMN') && (
                  <div>
                    {log.action === 'CREATE_COLUMN' && `Created column "${log.entityTitle}"`}
                    {log.action === 'UPDATE_COLUMN' && `Renamed column to "${log.entityTitle}"`}
                    {log.action === 'DELETE_COLUMN' && `Deleted column "${log.entityTitle}"`}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
