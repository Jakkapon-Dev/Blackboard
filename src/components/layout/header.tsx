'use client';

import React, { useState } from 'react';
import { User, Workspace } from '@prisma/client';
import { useAppStore } from '@/lib/user-store';
import {
  Search,
  Plus,
  History,
  ChevronDown,
  Layers,
  Sparkles,
  ShieldCheck,
  Check,
  Command,
} from 'lucide-react';
import { AddTaskDialog } from '../kanban/add-task-dialog';
import { CommandPalette } from './command-palette';
import { BoardWithDetails } from '@/lib/types';
import { useRouter } from 'next/navigation';

interface HeaderProps {
  workspace: Workspace;
  board: BoardWithDetails;
  users: User[];
  allTags: any[];
}

export function AppHeader({ workspace, board, users, allTags }: HeaderProps) {
  const router = useRouter();
  const {
    currentUser,
    setCurrentUser,
    isActivityDrawerOpen,
    setActivityDrawerOpen,
    searchQuery,
    setSearchQuery,
  } = useAppStore();

  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  const activeUser = currentUser || users[0];

  return (
    <>
      <header className="h-16 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md px-6 flex items-center justify-between gap-4 shrink-0 z-30">
        {/* Left: Workspace & Board Breadcrumbs */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                <span>{workspace.name}</span>
                <span>/</span>
                <span className="text-slate-200 font-semibold">{board.title}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Command Search Bar */}
        <div className="flex-1 max-w-md mx-4 hidden md:block">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks, descriptions, assignees..."
              className="w-full bg-slate-900/90 border border-slate-800/80 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-xl pl-9 pr-16 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none transition-all"
            />
            <button
              onClick={() => {
                const event = new KeyboardEvent('keydown', {
                  key: 'k',
                  ctrlKey: true,
                  bubbles: true,
                });
                window.dispatchEvent(event);
              }}
              className="absolute right-2 top-1.5 flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] text-slate-400 hover:text-slate-200"
              title="Open Command Palette (Ctrl+K)"
            >
              <Command className="w-2.5 h-2.5" />
              <span>K</span>
            </button>
          </div>
        </div>

        {/* Right: Actions, Activity Log Toggle, User Switcher */}
        <div className="flex items-center gap-3">
          {/* Create Task Button */}
          <button
            onClick={() => setIsNewTaskOpen(true)}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-blue-600/20 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Task</span>
          </button>

          {/* Activity Log Drawer Toggle */}
          <button
            onClick={() => setActivityDrawerOpen(!isActivityDrawerOpen)}
            className={`p-2 rounded-xl border text-xs font-medium transition-all flex items-center gap-1.5 ${
              isActivityDrawerOpen
                ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
            title="Toggle Board Activity Stream"
          >
            <History className="w-4 h-4" />
            <span className="hidden lg:inline">Activity</span>
          </button>

          {/* User Switcher (Simulates login / multi-role demonstration for interview / tech lead) */}
          <div className="relative">
            <button
              onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
              className="flex items-center gap-2 p-1.5 pl-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all"
            >
              <div className="w-6 h-6 rounded-full overflow-hidden bg-slate-800 border border-slate-700 shrink-0">
                {activeUser?.avatarUrl ? (
                  <img
                    src={activeUser.avatarUrl}
                    alt={activeUser.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="w-full h-full flex items-center justify-center text-[10px] font-bold text-slate-300">
                    {activeUser?.name?.charAt(0) || 'U'}
                  </span>
                )}
              </div>

              <div className="text-left hidden xl:block">
                <p className="text-xs font-semibold text-slate-200 leading-tight">
                  {activeUser?.name}
                </p>
                <p className="text-[10px] text-blue-400 font-medium">
                  {activeUser?.role}
                </p>
              </div>

              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isUserDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsUserDropdownOpen(false)}
                />
                <div className="absolute right-0 top-12 w-64 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-4 py-2 border-b border-slate-800 text-xs">
                    <p className="font-semibold text-slate-200">Switch Demo Persona</p>
                    <p className="text-[11px] text-slate-400">
                      Test role-based actions & audit trails
                    </p>
                  </div>

                  <div className="py-1">
                    {users.map((user) => {
                      const isSelected = activeUser?.id === user.id;
                      return (
                        <button
                          key={user.id}
                          onClick={() => {
                            setCurrentUser(user);
                            setIsUserDropdownOpen(false);
                          }}
                          className={`w-full px-4 py-2.5 text-left flex items-center justify-between hover:bg-slate-800/80 transition-colors ${
                            isSelected ? 'bg-blue-600/10' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-full overflow-hidden bg-slate-800 border border-slate-700 shrink-0">
                              {user.avatarUrl ? (
                                <img
                                  src={user.avatarUrl}
                                  alt={user.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="w-full h-full flex items-center justify-center text-xs font-bold text-slate-300">
                                  {user.name.charAt(0)}
                                </span>
                              )}
                            </div>
                            <div>
                              <p className="text-xs font-medium text-slate-200">{user.name}</p>
                              <p className="text-[10px] text-slate-400">{user.role}</p>
                            </div>
                          </div>

                          {isSelected && <Check className="w-4 h-4 text-blue-400" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Global Add Task Dialog */}
        <AddTaskDialog
          isOpen={isNewTaskOpen}
          onClose={() => setIsNewTaskOpen(false)}
          columns={board.columns}
          users={users}
          tags={allTags}
          workspaceId={board.workspaceId}
          boardId={board.id}
          onTaskCreated={() => {
            router.refresh();
          }}
        />
      </header>

      {/* Global Command Palette */}
      <CommandPalette
        board={board}
        onOpenNewTask={() => setIsNewTaskOpen(true)}
      />
    </>
  );
}
