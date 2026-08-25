'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Kanban,
  Calendar,
  BarChart3,
  History,
  Users,
  CheckSquare,
  Sparkles,
  ChevronRight,
  Shield,
  Layers,
} from 'lucide-react';
import { Workspace, Board } from '@prisma/client';

interface SidebarProps {
  workspace: Workspace & { boards: Board[] };
}

export function Sidebar({ workspace }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    {
      name: 'Kanban Board',
      href: '/',
      icon: <Kanban className="w-4 h-4" />,
      active: pathname === '/',
    },
    {
      name: 'Sprint Calendar',
      href: '/calendar',
      icon: <Calendar className="w-4 h-4" />,
      active: pathname === '/calendar',
    },
    {
      name: 'Sprint Analytics',
      href: '/analytics',
      icon: <BarChart3 className="w-4 h-4" />,
      active: pathname === '/analytics',
    },
    {
      name: 'Activity Stream',
      href: '/activity',
      icon: <History className="w-4 h-4" />,
      active: pathname === '/activity',
    },
    {
      name: 'Team & Roles',
      href: '/members',
      icon: <Users className="w-4 h-4" />,
      active: pathname === '/members',
    },
  ];

  return (
    <aside className="w-64 border-r border-slate-800/80 bg-slate-950 flex flex-col shrink-0">
      {/* Workspace Brand / Selector */}
      <div className="p-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3 px-2 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800/80">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center text-white font-black text-sm shadow-md">
            BB
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-xs font-bold text-slate-100 truncate">
              {workspace.name}
            </h1>
            <p className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Active Workspace
            </p>
          </div>
        </div>
      </div>

      {/* Main Navigation Menu */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Views & Operations
          </p>
          <nav className="space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  item.active
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/20 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.name}</span>
                </div>
                {item.active && <ChevronRight className="w-3.5 h-3.5 text-blue-400" />}
              </Link>
            ))}
          </nav>
        </div>

        {/* Boards in workspace */}
        <div>
          <div className="flex items-center justify-between px-3 mb-2">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Sprint Boards
            </p>
            <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
              {workspace.boards?.length || 1}
            </span>
          </div>

          <div className="space-y-1">
            {workspace.boards?.map((b) => (
              <Link
                key={b.id}
                href="/"
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-900/60 transition-colors"
              >
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                <span className="truncate">{b.title}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Project Architecture Badge / Tech Lead highlight banner */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 shadow-md">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-bold text-slate-200">Architecture Features</span>
          </div>
          <ul className="text-[11px] text-slate-400 space-y-1.5 list-disc pl-4">
            <li>Optimistic Kanban DND</li>
            <li>Sprint Velocity & Analytics</li>
            <li>Interactive Sprint Calendar</li>
            <li>Command Palette (Ctrl+K)</li>
            <li>Prisma Audit Log stream</li>
          </ul>
        </div>
      </div>

      {/* Footer Profile / Tech Info */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/60">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          <span>Role: Admin / Full Access</span>
        </div>
      </div>
    </aside>
  );
}
