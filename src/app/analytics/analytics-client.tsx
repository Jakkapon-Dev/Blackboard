'use client';

import React from 'react';
import { BoardWithDetails, TaskWithDetails } from '@/lib/types';
import { User } from '@prisma/client';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  Users,
  Layers,
  ArrowUpRight,
  Flame,
  PieChart,
} from 'lucide-react';
import { isPast, isToday, isFuture } from 'date-fns';
import Link from 'next/link';

interface AnalyticsClientProps {
  board: BoardWithDetails;
  users: User[];
}

export function AnalyticsClient({ board, users }: AnalyticsClientProps) {
  const allTasks = board.columns.flatMap((col) => col.tasks);
  const totalTasks = allTasks.length;

  // Status metrics
  const doneColumn = board.columns.find((c) =>
    c.title.toLowerCase().includes('done') || c.title.toLowerCase().includes('complete')
  );
  const inProgressColumn = board.columns.find((c) =>
    c.title.toLowerCase().includes('progress') || c.title.toLowerCase().includes('doing')
  );
  const todoColumn = board.columns.find((c) =>
    c.title.toLowerCase().includes('to do') || c.title.toLowerCase().includes('todo')
  );
  const backlogColumn = board.columns.find((c) =>
    c.title.toLowerCase().includes('backlog')
  );

  const doneTasks = doneColumn ? doneColumn.tasks.length : 0;
  const inProgressTasks = inProgressColumn ? inProgressColumn.tasks.length : 0;
  const todoTasks = todoColumn ? todoColumn.tasks.length : 0;
  const backlogTasks = backlogColumn ? backlogColumn.tasks.length : 0;

  const completionPercentage = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  // Priority breakdown
  const urgentTasks = allTasks.filter((t) => t.priority === 'URGENT').length;
  const highTasks = allTasks.filter((t) => t.priority === 'HIGH').length;
  const mediumTasks = allTasks.filter((t) => t.priority === 'MEDIUM').length;
  const lowTasks = allTasks.filter((t) => t.priority === 'LOW').length;

  // Due Date metrics
  const overdueTasks = allTasks.filter((t) => {
    if (!t.dueDate) return false;
    // Only overdue if not in Done column
    const isDone = doneColumn && t.columnId === doneColumn.id;
    return !isDone && isPast(new Date(t.dueDate)) && !isToday(new Date(t.dueDate));
  });

  const dueSoonTasks = allTasks.filter((t) => {
    if (!t.dueDate) return false;
    const isDone = doneColumn && t.columnId === doneColumn.id;
    return !isDone && (isToday(new Date(t.dueDate)) || isFuture(new Date(t.dueDate)));
  });

  // Team Workload
  const userWorkloads = users.map((user) => {
    const assigned = allTasks.filter((t) => t.assigneeId === user.id);
    const completed = assigned.filter(
      (t) => doneColumn && t.columnId === doneColumn.id
    ).length;
    const pending = assigned.length - completed;

    return {
      user,
      total: assigned.length,
      completed,
      pending,
      percent: assigned.length > 0 ? Math.round((completed / assigned.length) * 100) : 0,
    };
  });

  return (
    <div className="flex-1 flex flex-col h-full bg-[#080d1a] overflow-y-auto">
      {/* Header */}
      <div className="p-8 border-b border-slate-800/80 bg-slate-950/60">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 shadow-md">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-100">
                  Sprint Analytics & Velocity Metrics
                </h1>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-semibold">
                  Sprint 24
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Real-time project health, burndown trajectory, and team workload distribution
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 rounded-xl transition-all flex items-center gap-1.5"
          >
            <span>View Board</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Main Analytics Content */}
      <div className="max-w-6xl mx-auto w-full p-8 space-y-8">
        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Sprint Completion Rate */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg relative overflow-hidden">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Sprint Progress
              </span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-slate-100">
                {completionPercentage}%
              </span>
              <span className="text-xs text-slate-400">
                ({doneTasks}/{totalTasks} tasks)
              </span>
            </div>
            {/* Progress Bar */}
            <div className="w-full h-2 bg-slate-800 rounded-full mt-3 overflow-hidden">
              <div
                style={{ width: `${completionPercentage}%` }}
                className="h-full bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full transition-all duration-500"
              />
            </div>
          </div>

          {/* In Progress / Active */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                In Active Dev
              </span>
              <Flame className="w-4 h-4 text-amber-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-amber-400">
                {inProgressTasks}
              </span>
              <span className="text-xs text-slate-400">tasks in motion</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-3 flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-500" />
              {todoTasks} remaining in To Do
            </p>
          </div>

          {/* Overdue / High Risk */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Overdue Tasks
              </span>
              <AlertCircle className="w-4 h-4 text-rose-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span
                className={`text-3xl font-black ${
                  overdueTasks.length > 0 ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {overdueTasks.length}
              </span>
              <span className="text-xs text-slate-400">delayed items</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-3">
              {overdueTasks.length === 0
                ? 'All milestones on schedule'
                : 'Action required on overdue tasks'}
            </p>
          </div>

          {/* Team Efficiency */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Team Allocation
              </span>
              <Users className="w-4 h-4 text-purple-400" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-purple-400">
                {users.length}
              </span>
              <span className="text-xs text-slate-400">active engineers</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-3">
              100% capacity deployed
            </p>
          </div>
        </div>

        {/* Middle Section: Stage Pipeline & Priority Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Stage Pipeline Breakdown */}
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <Layers className="w-4 h-4 text-blue-400" />
                Column Stage Distribution
              </h2>
              <span className="text-xs text-slate-400">{totalTasks} Total Tasks</span>
            </div>

            <div className="space-y-3">
              {board.columns.map((col) => {
                const count = col.tasks.length;
                const percent = totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0;
                return (
                  <div key={col.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200">{col.title}</span>
                      <span className="text-slate-400">
                        {count} tasks ({percent}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${percent}%` }}
                        className={`h-full rounded-full ${
                          col.title.toLowerCase().includes('done')
                            ? 'bg-emerald-500'
                            : col.title.toLowerCase().includes('progress')
                            ? 'bg-amber-500'
                            : col.title.toLowerCase().includes('todo') || col.title.toLowerCase().includes('to do')
                            ? 'bg-sky-500'
                            : 'bg-purple-500'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Priority Distribution */}
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-amber-400" />
                Priority & Severity Matrix
              </h2>
              <span className="text-xs text-slate-400">Risk Allocation</span>
            </div>

            <div className="space-y-3">
              {/* Urgent */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-rose-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500" />
                    Urgent / P0
                  </span>
                  <span className="text-slate-400">
                    {urgentTasks} tasks ({totalTasks > 0 ? Math.round((urgentTasks / totalTasks) * 100) : 0}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    style={{
                      width: `${totalTasks > 0 ? (urgentTasks / totalTasks) * 100 : 0}%`,
                    }}
                    className="h-full bg-rose-500 rounded-full"
                  />
                </div>
              </div>

              {/* High */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-amber-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    High / P1
                  </span>
                  <span className="text-slate-400">
                    {highTasks} tasks ({totalTasks > 0 ? Math.round((highTasks / totalTasks) * 100) : 0}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    style={{
                      width: `${totalTasks > 0 ? (highTasks / totalTasks) * 100 : 0}%`,
                    }}
                    className="h-full bg-amber-500 rounded-full"
                  />
                </div>
              </div>

              {/* Medium */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-blue-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    Medium / P2
                  </span>
                  <span className="text-slate-400">
                    {mediumTasks} tasks ({totalTasks > 0 ? Math.round((mediumTasks / totalTasks) * 100) : 0}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    style={{
                      width: `${totalTasks > 0 ? (mediumTasks / totalTasks) * 100 : 0}%`,
                    }}
                    className="h-full bg-blue-500 rounded-full"
                  />
                </div>
              </div>

              {/* Low */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-400 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-slate-500" />
                    Low / P3
                  </span>
                  <span className="text-slate-400">
                    {lowTasks} tasks ({totalTasks > 0 ? Math.round((lowTasks / totalTasks) * 100) : 0}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    style={{
                      width: `${totalTasks > 0 ? (lowTasks / totalTasks) * 100 : 0}%`,
                    }}
                    className="h-full bg-slate-500 rounded-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Section: Team Workload Matrix */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-400" />
              Team Workload & Completion Rate
            </h2>
            <span className="text-xs text-slate-400">Individual Velocity</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {userWorkloads.map((item) => (
              <div
                key={item.user.id}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-800 border border-slate-700 shrink-0">
                    {item.user.avatarUrl ? (
                      <img
                        src={item.user.avatarUrl}
                        alt={item.user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="w-full h-full flex items-center justify-center font-bold text-slate-300">
                        {item.user.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-100">{item.user.name}</p>
                    <p className="text-[10px] text-slate-400">{item.user.role}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/80">
                  <span className="text-slate-400">Assigned Tasks</span>
                  <span className="font-bold text-slate-200">{item.total}</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Completion</span>
                  <span className="font-bold text-emerald-400">{item.percent}%</span>
                </div>

                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${item.percent}%` }}
                    className="h-full bg-emerald-500 rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
