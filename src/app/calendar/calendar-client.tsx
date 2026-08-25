'use client';

import React, { useState } from 'react';
import { BoardWithDetails, TaskWithDetails, ActivityLogWithUser } from '@/lib/types';
import { User, Tag } from '@prisma/client';
import { TaskModal } from '@/components/kanban/task-modal';
import { AddTaskDialog } from '@/components/kanban/add-task-dialog';
import {
  format,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Filter,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/user-store';

interface CalendarClientProps {
  board: BoardWithDetails;
  users: User[];
  tags: Tag[];
  initialLogs: ActivityLogWithUser[];
}

export function CalendarClient({ board, users, tags, initialLogs }: CalendarClientProps) {
  const router = useRouter();
  const { currentUser } = useAppStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedTask, setSelectedTask] = useState<TaskWithDetails | null>(null);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [selectedDateForNewTask, setSelectedDateForNewTask] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('ALL');

  // Flatten all tasks from all columns in the board
  const allTasks: TaskWithDetails[] = board.columns.flatMap((col) => col.tasks);

  // Month navigation
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const goToToday = () => setCurrentMonth(new Date());

  // Calculate calendar grid days
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });

  const getPriorityDot = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return 'bg-rose-500 text-rose-400';
      case 'HIGH':
        return 'bg-amber-500 text-amber-400';
      case 'MEDIUM':
        return 'bg-blue-500 text-blue-400';
      case 'LOW':
      default:
        return 'bg-slate-500 text-slate-400';
    }
  };

  const handleDayClick = (day: Date) => {
    setSelectedDateForNewTask(format(day, 'yyyy-MM-dd'));
    setIsAddTaskOpen(true);
  };

  // Filter tasks
  const filteredTasks = allTasks.filter((task) => {
    if (priorityFilter !== 'ALL' && task.priority !== priorityFilter) return false;
    if (assigneeFilter !== 'ALL' && task.assigneeId !== assigneeFilter) return false;
    return true;
  });

  const selectedTaskLogs = selectedTask
    ? initialLogs.filter((l) => l.taskId === selectedTask.id)
    : [];

  return (
    <div className="flex-1 flex flex-col h-full bg-[#080d1a] overflow-hidden">
      {/* Calendar Header Toolbar */}
      <div className="px-8 py-4 border-b border-slate-800/80 bg-slate-950/60 flex flex-wrap items-center justify-between gap-4 shrink-0">
        {/* Left: Month Selector & Controls */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                {format(currentMonth, 'MMMM yyyy')}
              </h1>
              <p className="text-xs text-slate-400">
                Sprint Schedule & Due Date Milestone Tracker
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 ml-4 bg-slate-900 border border-slate-800 rounded-xl p-1">
            <button
              onClick={prevMonth}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              onClick={goToToday}
              className="px-2.5 py-1 text-xs font-semibold text-slate-200 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              Today
            </button>

            <button
              onClick={nextMonth}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Filters & Quick Add */}
        <div className="flex items-center gap-3">
          {/* Priority filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-1.5 outline-none hover:border-slate-700"
          >
            <option value="ALL">All Priorities</option>
            <option value="URGENT">Urgent</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          {/* Assignee filter */}
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="bg-slate-900 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-1.5 outline-none hover:border-slate-700"
          >
            <option value="ALL">All Assignees</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              setSelectedDateForNewTask(format(new Date(), 'yyyy-MM-dd'));
              setIsAddTaskOpen(true);
            }}
            className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-blue-600/20 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Weekday Header */}
      <div className="grid grid-cols-7 border-b border-slate-800/80 bg-slate-950/40 shrink-0 text-center py-2.5 text-xs font-semibold text-slate-400">
        <div>SUN</div>
        <div>MON</div>
        <div>TUE</div>
        <div>WED</div>
        <div>THU</div>
        <div>FRI</div>
        <div>SAT</div>
      </div>

      {/* Calendar Month Grid */}
      <div className="flex-1 grid grid-cols-7 grid-rows-5 gap-[1px] bg-slate-800/50 overflow-y-auto">
        {calendarDays.map((day) => {
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isCurrentDay = isToday(day);

          // Get tasks due on this date
          const dayTasks = filteredTasks.filter(
            (t) => t.dueDate && isSameDay(new Date(t.dueDate), day)
          );

          return (
            <div
              key={day.toString()}
              onClick={() => handleDayClick(day)}
              className={`group flex flex-col p-2 min-h-[100px] transition-colors relative cursor-pointer ${
                isCurrentMonth
                  ? 'bg-slate-950/90 hover:bg-slate-900/60'
                  : 'bg-slate-950/40 text-slate-600 hover:bg-slate-900/40'
              }`}
            >
              {/* Day Header Number */}
              <div className="flex items-center justify-between mb-1.5">
                <span
                  className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full ${
                    isCurrentDay
                      ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30'
                      : isCurrentMonth
                      ? 'text-slate-300'
                      : 'text-slate-600'
                  }`}
                >
                  {format(day, 'd')}
                </span>

                {/* Hover Add Task indicator */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDayClick(day);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-opacity"
                  title="Add task on this date"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Tasks List for this day */}
              <div className="flex-1 space-y-1.5 overflow-y-auto pr-0.5">
                {dayTasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTask(task);
                    }}
                    className="p-1.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/50 text-[11px] text-slate-200 transition-all shadow-xs"
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          getPriorityDot(task.priority).split(' ')[0]
                        }`}
                      />
                      <span className="font-medium truncate flex-1">{task.title}</span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 truncate max-w-[80px]">
                        {task.columnId === board.columns[0]?.id
                          ? 'Backlog'
                          : task.columnId === board.columns[1]?.id
                          ? 'To Do'
                          : task.columnId === board.columns[2]?.id
                          ? 'In Progress'
                          : 'Done'}
                      </span>

                      {task.assignee && (
                        <div
                          className="w-4 h-4 rounded-full overflow-hidden border border-slate-700 bg-slate-800 shrink-0"
                          title={task.assignee.name}
                        >
                          {task.assignee.avatarUrl ? (
                            <img
                              src={task.assignee.avatarUrl}
                              alt={task.assignee.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-[8px] flex items-center justify-center font-bold">
                              {task.assignee.name.charAt(0)}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Task Modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          users={users}
          allTags={tags}
          workspaceId={board.workspaceId}
          boardId={board.id}
          taskLogs={selectedTaskLogs}
          onTaskUpdated={() => {
            router.refresh();
          }}
        />
      )}

      {/* Add Task Dialog */}
      <AddTaskDialog
        isOpen={isAddTaskOpen}
        onClose={() => setIsAddTaskOpen(false)}
        columns={board.columns}
        users={users}
        tags={tags}
        workspaceId={board.workspaceId}
        boardId={board.id}
        onTaskCreated={() => {
          router.refresh();
        }}
      />
    </div>
  );
}
