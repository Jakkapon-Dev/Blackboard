'use client';

import React, { useState } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { ColumnWithTasks, TaskWithDetails } from '@/lib/types';
import { TaskCard } from './task-card';
import { Plus, MoreHorizontal, Edit2, Trash2 } from 'lucide-react';
import { renameColumn, deleteColumn } from '@/actions/column-actions';
import { useAppStore } from '@/lib/user-store';

interface ColumnProps {
  column: ColumnWithTasks;
  workspaceId: string;
  boardId: string;
  onSelectTask: (task: TaskWithDetails) => void;
  onQuickAddTask: (columnId: string) => void;
}

export function KanbanColumn({
  column,
  workspaceId,
  boardId,
  onSelectTask,
  onQuickAddTask,
}: ColumnProps) {
  const { currentUser, searchQuery, selectedPriorityFilter, selectedTagFilter } = useAppStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [columnTitle, setColumnTitle] = useState(column.title);

  const getColumnAccent = (title: string) => {
    const lower = title.toLowerCase();
    if (lower.includes('backlog')) return 'border-t-purple-500 text-purple-400 bg-purple-500/10';
    if (lower.includes('todo') || lower.includes('to do')) return 'border-t-sky-500 text-sky-400 bg-sky-500/10';
    if (lower.includes('progress') || lower.includes('doing')) return 'border-t-amber-500 text-amber-400 bg-amber-500/10';
    if (lower.includes('done') || lower.includes('complete')) return 'border-t-emerald-500 text-emerald-400 bg-emerald-500/10';
    return 'border-t-blue-500 text-blue-400 bg-blue-500/10';
  };

  const handleRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!columnTitle.trim() || columnTitle === column.title) {
      setIsRenaming(false);
      return;
    }

    await renameColumn({
      columnId: column.id,
      title: columnTitle,
      boardId,
      workspaceId,
      userId: currentUser?.id || 'admin',
    });

    setIsRenaming(false);
  };

  const handleDelete = async () => {
    if (column.tasks.length > 0) {
      if (!confirm(`Column has ${column.tasks.length} tasks. Are you sure you want to delete it?`)) return;
    }

    await deleteColumn({
      columnId: column.id,
      boardId,
      workspaceId,
      userId: currentUser?.id || 'admin',
    });
  };

  // Filter tasks by search query, priority, and tag
  const filteredTasks = column.tasks.filter((t) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q);
      const matchAssignee = t.assignee?.name.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchAssignee) return false;
    }

    if (selectedPriorityFilter && t.priority !== selectedPriorityFilter) {
      return false;
    }

    if (selectedTagFilter && !t.tags.some((tagRel) => tagRel.tag.id === selectedTagFilter)) {
      return false;
    }

    return true;
  });

  const accentClass = getColumnAccent(column.title);

  return (
    <div className="flex flex-col w-80 shrink-0 bg-slate-900/70 border border-slate-800/80 rounded-2xl max-h-full overflow-hidden shadow-lg">
      {/* Column Header */}
      <div className={`px-4 py-3 border-t-2 border-b border-slate-800/80 flex items-center justify-between bg-slate-950/40 ${accentClass.split(' ')[0]}`}>
        <div className="flex items-center gap-2 flex-1 min-w-0 mr-2">
          {isRenaming ? (
            <form onSubmit={handleRename} className="flex-1">
              <input
                autoFocus
                type="text"
                value={columnTitle}
                onChange={(e) => setColumnTitle(e.target.value)}
                onBlur={handleRename}
                className="w-full bg-slate-900 border border-blue-500 rounded px-2 py-0.5 text-xs text-white outline-none"
              />
            </form>
          ) : (
            <h3
              onClick={() => setIsRenaming(true)}
              className="text-sm font-semibold text-slate-200 hover:text-white truncate cursor-pointer"
              title="Click to rename"
            >
              {column.title}
            </h3>
          )}

          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-medium shrink-0">
            {filteredTasks.length}
          </span>
        </div>

        {/* Column Actions Menu */}
        <div className="relative flex items-center gap-1">
          <button
            onClick={() => onQuickAddTask(column.id)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
            title="Add task to this column"
          >
            <Plus className="w-4 h-4" />
          </button>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {isMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setIsMenuOpen(false)}
              />
              <div className="absolute right-0 top-7 w-36 bg-slate-900 border border-slate-800 rounded-xl shadow-xl py-1 z-30 animate-in fade-in zoom-in-95 duration-100">
                <button
                  onClick={() => {
                    setIsRenaming(true);
                    setIsMenuOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs text-slate-300 hover:text-white hover:bg-slate-800 flex items-center gap-2"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Rename
                </button>
                <button
                  onClick={() => {
                    handleDelete();
                    setIsMenuOpen(false);
                  }}
                  className="w-full px-3 py-1.5 text-left text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete Column
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Droppable Task Container */}
      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 p-3 overflow-y-auto transition-colors min-h-[140px] ${
              snapshot.isDraggingOver ? 'bg-blue-500/5' : ''
            }`}
          >
            {filteredTasks.map((task, idx) => (
              <TaskCard
                key={task.id}
                task={task}
                index={idx}
                onSelect={onSelectTask}
              />
            ))}
            {provided.placeholder}

            {/* Quick inline Add Button at bottom of column */}
            <button
              onClick={() => onQuickAddTask(column.id)}
              className="w-full py-2 px-3 mt-1 border border-dashed border-slate-800 hover:border-slate-700 hover:bg-slate-800/40 rounded-xl text-xs text-slate-400 hover:text-slate-200 transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add task
            </button>
          </div>
        )}
      </Droppable>
    </div>
  );
}
