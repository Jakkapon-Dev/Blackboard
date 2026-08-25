'use client';

import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { TaskWithDetails } from '@/lib/types';
import { Calendar, MessageSquare, AlertCircle, CheckSquare, GitBranch, GitPullRequest } from 'lucide-react';
import { format, isPast } from 'date-fns';

interface TaskCardProps {
  task: TaskWithDetails;
  index: number;
  onSelect: (task: TaskWithDetails) => void;
}

export function TaskCard({ task, index, onSelect }: TaskCardProps) {
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'URGENT':
        return {
          bg: 'bg-rose-500/15 border-rose-500/30 text-rose-400',
          label: 'Urgent',
        };
      case 'HIGH':
        return {
          bg: 'bg-amber-500/15 border-amber-500/30 text-amber-400',
          label: 'High',
        };
      case 'MEDIUM':
        return {
          bg: 'bg-blue-500/15 border-blue-500/30 text-blue-400',
          label: 'Medium',
        };
      case 'LOW':
      default:
        return {
          bg: 'bg-slate-500/15 border-slate-500/30 text-slate-400',
          label: 'Low',
        };
    }
  };

  const priorityStyle = getPriorityBadge(task.priority);
  const isOverdue = task.dueDate ? isPast(new Date(task.dueDate)) : false;

  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter((s) => s.isCompleted).length || 0;
  const subtaskPercent = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onSelect(task)}
          className={`group rounded-xl p-3.5 mb-3 select-none transition-all cursor-pointer ${
            snapshot.isDragging
              ? 'bg-slate-800/95 border-2 border-blue-500 shadow-2xl scale-[1.02] rotate-1 z-50'
              : 'glass-card hover:border-slate-700/80 hover:bg-slate-900/80 shadow-sm'
          }`}
        >
          {/* Tags & Priority Header */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${priorityStyle.bg}`}
              >
                {priorityStyle.label}
              </span>

              {task.tags?.map(({ tag }) => (
                <span
                  key={tag.id}
                  style={{
                    backgroundColor: `${tag.color}20`,
                    borderColor: `${tag.color}40`,
                    color: tag.color,
                  }}
                  className="text-[10px] px-2 py-0.5 rounded-full font-medium border"
                >
                  {tag.name}
                </span>
              ))}
            </div>

            {/* GitHub Branch/PR Badge */}
            {task.prNumber && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-medium flex items-center gap-1 border ${
                  task.prStatus === 'MERGED'
                    ? 'bg-purple-500/10 border-purple-500/30 text-purple-400'
                    : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                }`}
                title={`PR #${task.prNumber} (${task.prStatus || 'OPEN'})`}
              >
                <GitPullRequest className="w-2.5 h-2.5" />
                #{task.prNumber}
              </span>
            )}
          </div>

          {/* Task Title */}
          <h4 className="text-sm font-medium text-slate-100 group-hover:text-blue-300 transition-colors line-clamp-2 mb-2 leading-snug">
            {task.title}
          </h4>

          {/* Description Preview (if any) */}
          {task.description && (
            <p className="text-xs text-slate-400 line-clamp-2 mb-2.5 leading-relaxed">
              {task.description}
            </p>
          )}

          {/* Subtasks Progress Bar (if task has subtasks) */}
          {totalSubtasks > 0 && (
            <div className="mb-3 space-y-1">
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span className="flex items-center gap-1 font-medium text-slate-300">
                  <CheckSquare className="w-3 h-3 text-emerald-400" />
                  Subtasks
                </span>
                <span>
                  {completedSubtasks}/{totalSubtasks} ({subtaskPercent}%)
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                <div
                  style={{ width: `${subtaskPercent}%` }}
                  className={`h-full rounded-full transition-all duration-300 ${
                    subtaskPercent === 100 ? 'bg-emerald-400' : 'bg-blue-500'
                  }`}
                />
              </div>
            </div>
          )}

          {/* Card Footer: Due Date, Comments, Assignee */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 mt-1">
            <div className="flex items-center gap-3">
              {task.dueDate && (
                <div
                  className={`flex items-center gap-1 text-[11px] font-medium ${
                    isOverdue ? 'text-rose-400' : 'text-slate-400'
                  }`}
                  title={isOverdue ? 'Overdue' : 'Due date'}
                >
                  {isOverdue ? (
                    <AlertCircle className="w-3.5 h-3.5" />
                  ) : (
                    <Calendar className="w-3.5 h-3.5" />
                  )}
                  <span>{format(new Date(task.dueDate), 'MMM d')}</span>
                </div>
              )}

              {task.comments && task.comments.length > 0 && (
                <div className="flex items-center gap-1 text-[11px] text-slate-400">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{task.comments.length}</span>
                </div>
              )}
            </div>

            {/* Assignee Avatar */}
            <div>
              {task.assignee ? (
                <div
                  className="w-6 h-6 rounded-full overflow-hidden border border-slate-700 bg-slate-800"
                  title={`Assigned to ${task.assignee.name}`}
                >
                  {task.assignee.avatarUrl ? (
                    <img
                      src={task.assignee.avatarUrl}
                      alt={task.assignee.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="w-full h-full flex items-center justify-center text-[10px] font-bold text-slate-300">
                      {task.assignee.name.charAt(0)}
                    </span>
                  )}
                </div>
              ) : (
                <div
                  className="w-6 h-6 rounded-full border border-dashed border-slate-700 flex items-center justify-center text-slate-500 hover:text-slate-400 text-[10px]"
                  title="Unassigned"
                >
                  -
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
}
