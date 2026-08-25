'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Kanban,
  Calendar,
  BarChart3,
  History,
  Users,
  Plus,
  ArrowRight,
  Sparkles,
  Command,
  X,
} from 'lucide-react';
import { BoardWithDetails, TaskWithDetails } from '@/lib/types';

interface CommandPaletteProps {
  board?: BoardWithDetails | null;
  onOpenNewTask?: () => void;
  onSelectTask?: (task: TaskWithDetails) => void;
}

export function CommandPalette({ board, onOpenNewTask, onSelectTask }: CommandPaletteProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!isOpen) return null;

  const allTasks = board?.columns.flatMap((col) => col.tasks) || [];

  const filteredTasks = query
    ? allTasks.filter(
        (t) =>
          t.title.toLowerCase().includes(query.toLowerCase()) ||
          t.description?.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  const handleNavigate = (path: string) => {
    setIsOpen(false);
    setQuery('');
    router.push(path);
  };

  const navCommands = [
    { label: 'Kanban Board', path: '/', icon: <Kanban className="w-4 h-4 text-blue-400" /> },
    { label: 'Sprint Calendar', path: '/calendar', icon: <Calendar className="w-4 h-4 text-indigo-400" /> },
    { label: 'Sprint Analytics', path: '/analytics', icon: <BarChart3 className="w-4 h-4 text-emerald-400" /> },
    { label: 'Activity Stream', path: '/activity', icon: <History className="w-4 h-4 text-amber-400" /> },
    { label: 'Team & Roles', path: '/members', icon: <Users className="w-4 h-4 text-purple-400" /> },
  ].filter((cmd) => cmd.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={() => setIsOpen(false)}
      />

      {/* Palette Modal */}
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col z-10 animate-in zoom-in-95 duration-100">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-800 bg-slate-950/60">
          <Search className="w-4 h-4 text-slate-400 mr-3 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command, search tasks, or jump to view..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 outline-none"
          />
          <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono ml-2 shrink-0">
            ESC
          </span>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-3 space-y-4">
          {/* Quick Actions */}
          <div>
            <p className="px-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Quick Actions
            </p>
            <button
              onClick={() => {
                setIsOpen(false);
                onOpenNewTask?.();
              }}
              className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium text-slate-200 hover:bg-blue-600/20 hover:text-blue-300 flex items-center justify-between transition-colors group"
            >
              <div className="flex items-center gap-2.5">
                <div className="p-1 rounded-lg bg-blue-500/10 text-blue-400">
                  <Plus className="w-3.5 h-3.5" />
                </div>
                <span>Create New Task</span>
              </div>
              <span className="text-[10px] text-slate-500 group-hover:text-slate-400">Action</span>
            </button>
          </div>

          {/* Navigation Commands */}
          {navCommands.length > 0 && (
            <div>
              <p className="px-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Navigation
              </p>
              <div className="space-y-0.5">
                {navCommands.map((cmd) => (
                  <button
                    key={cmd.path}
                    onClick={() => handleNavigate(cmd.path)}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium text-slate-200 hover:bg-slate-800 flex items-center justify-between transition-colors group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-1 rounded-lg bg-slate-800">{cmd.icon}</div>
                      <span>{cmd.label}</span>
                    </div>
                    <ArrowRight className="w-3 h-3 text-slate-600 group-hover:text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Task Search Results */}
          {filteredTasks.length > 0 && (
            <div>
              <p className="px-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Tasks Found ({filteredTasks.length})
              </p>
              <div className="space-y-1">
                {filteredTasks.slice(0, 5).map((task) => (
                  <div
                    key={task.id}
                    onClick={() => {
                      setIsOpen(false);
                      onSelectTask?.(task);
                    }}
                    className="px-3 py-2 rounded-xl text-xs bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800/80 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0 mr-2">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          task.priority === 'URGENT'
                            ? 'bg-rose-500'
                            : task.priority === 'HIGH'
                            ? 'bg-amber-500'
                            : task.priority === 'MEDIUM'
                            ? 'bg-blue-500'
                            : 'bg-slate-500'
                        }`}
                      />
                      <span className="font-medium text-slate-200 truncate">{task.title}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {task.assignee?.name || 'Unassigned'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-slate-800/80 bg-slate-950/60 text-[11px] text-slate-400 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">
                ↑↓
              </kbd>{' '}
              Navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">
                ↵
              </kbd>{' '}
              Select
            </span>
          </div>
          <span className="flex items-center gap-1">
            <Command className="w-3 h-3 text-slate-400" />
            Global Palette
          </span>
        </div>
      </div>
    </div>
  );
}
