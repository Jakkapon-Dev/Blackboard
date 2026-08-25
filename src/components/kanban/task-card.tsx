'use client';

import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { TaskWithDetails } from '@/lib/types';
import { Calendar, MessageSquare, AlertCircle, Clock } from 'lucide-react';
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
          </div>

          {/* Task Title */}
          <h4 className="text-sm font-medium text-slate-100 group-hover:text-blue-300 transition-colors line-clamp-2 mb-2 leading-snug">
            {task.title}
          </h4>

          {/* Description Preview (if any) */}
          {task.description && (
            <p className="text-xs text-slate-400 line-clamp-2 mb-3 leading-relaxed">
              {task.description}
            </p>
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
