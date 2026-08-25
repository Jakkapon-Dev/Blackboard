'use client';

import React, { useState, useOptimistic, useTransition, useEffect } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { BoardWithDetails, TaskWithDetails, ActivityLogWithUser } from '@/lib/types';
import { KanbanColumn } from './column';
import { TaskModal } from './task-modal';
import { AddTaskDialog } from './add-task-dialog';
import { ActivityDrawer } from '../activity/activity-drawer';
import { ToastUndo, UndoToastData } from '../ui/toast-undo';
import { moveTask } from '@/actions/task-actions';
import { createColumn } from '@/actions/column-actions';
import { User, Tag } from '@prisma/client';
import { Plus, Sparkles, Filter, X } from 'lucide-react';
import { useAppStore } from '@/lib/user-store';
import { useRouter } from 'next/navigation';

interface BoardProps {
  initialBoard: BoardWithDetails;
  users: User[];
  tags: Tag[];
  initialLogs: ActivityLogWithUser[];
}

export function KanbanBoard({ initialBoard, users, tags, initialLogs }: BoardProps) {
  const router = useRouter();
  const {
    currentUser,
    setCurrentUser,
    selectedPriorityFilter,
    setSelectedPriorityFilter,
    selectedTagFilter,
    setSelectedTagFilter,
    searchQuery,
    setSearchQuery,
  } = useAppStore();

  const [board, setBoard] = useState<BoardWithDetails>(initialBoard);
  const [selectedTask, setSelectedTask] = useState<TaskWithDetails | null>(null);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [quickAddColumnId, setQuickAddColumnId] = useState<string | undefined>(undefined);
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const [undoToast, setUndoToast] = useState<UndoToastData | null>(null);
  const [, startTransition] = useTransition();

  // Sync state when initialBoard updates from Server Actions revalidate
  useEffect(() => {
    setBoard(initialBoard);
  }, [initialBoard]);

  // Set default current user if none selected
  useEffect(() => {
    if (!currentUser && users.length > 0) {
      setCurrentUser(users[0]);
    }
  }, [currentUser, users, setCurrentUser]);

  const activeUserId = currentUser?.id || users[0]?.id;

  // Handle Drag & Drop with Optimistic UI Update & Undo support
  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    // If dropped in same place, do nothing
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    // Snapshot board before move for undo
    const previousBoardState = JSON.parse(JSON.stringify(board));

    // 1. Optimistically calculate new state
    const sourceColIndex = board.columns.findIndex((c) => c.id === source.droppableId);
    const destColIndex = board.columns.findIndex((c) => c.id === destination.droppableId);

    if (sourceColIndex === -1 || destColIndex === -1) return;

    const sourceCol = board.columns[sourceColIndex];
    const destCol = board.columns[destColIndex];

    const sourceTasks = Array.from(sourceCol.tasks);
    const [movedTask] = sourceTasks.splice(source.index, 1);

    if (source.droppableId === destination.droppableId) {
      // Intra-column reorder
      sourceTasks.splice(destination.index, 0, movedTask);
      const newColumns = [...board.columns];
      newColumns[sourceColIndex] = {
        ...sourceCol,
        tasks: sourceTasks,
      };

      setBoard({
        ...board,
        columns: newColumns,
      });
    } else {
      // Cross-column move
      const destTasks = Array.from(destCol.tasks);
      const updatedMovedTask = {
        ...movedTask,
        columnId: destCol.id,
      };
      destTasks.splice(destination.index, 0, updatedMovedTask);

      const newColumns = [...board.columns];
      newColumns[sourceColIndex] = {
        ...sourceCol,
        tasks: sourceTasks,
      };
      newColumns[destColIndex] = {
        ...destCol,
        tasks: destTasks,
      };

      setBoard({
        ...board,
        columns: newColumns,
      });

      // Show Undo Toast
      setUndoToast({
        id: Date.now().toString(),
        message: `Moved "${movedTask.title}" to ${destCol.title}`,
        onUndo: () => {
          setBoard(previousBoardState);
          startTransition(async () => {
            await moveTask({
              taskId: draggableId,
              sourceColumnId: destination.droppableId,
              destinationColumnId: source.droppableId,
              sourceIndex: destination.index,
              destinationIndex: source.index,
              userId: activeUserId,
              workspaceId: board.workspaceId,
              boardId: board.id,
            });
            router.refresh();
          });
        },
      });
    }

    // 2. Persist to Database & Record Activity Log via Server Action
    startTransition(async () => {
      const res = await moveTask({
        taskId: draggableId,
        sourceColumnId: source.droppableId,
        destinationColumnId: destination.droppableId,
        sourceIndex: source.index,
        destinationIndex: destination.index,
        userId: activeUserId,
        workspaceId: board.workspaceId,
        boardId: board.id,
      });

      if (!res.success) {
        // Revert to initial state on error
        setBoard(initialBoard);
        alert('Failed to move task: ' + res.error);
      } else {
        router.refresh();
      }
    });
  };

  const handleAddColumn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColumnTitle.trim()) return;

    await createColumn({
      title: newColumnTitle,
      boardId: board.id,
      workspaceId: board.workspaceId,
      userId: activeUserId,
    });

    setNewColumnTitle('');
    setIsAddingColumn(false);
    router.refresh();
  };

  const handleOpenTask = (task: TaskWithDetails) => {
    setSelectedTask(task);
  };

  const handleOpenTaskById = (taskId: string) => {
    for (const col of board.columns) {
      const found = col.tasks.find((t) => t.id === taskId);
      if (found) {
        setSelectedTask(found);
        break;
      }
    }
  };

  const handleQuickAdd = (columnId: string) => {
    setQuickAddColumnId(columnId);
    setIsAddTaskOpen(true);
  };

  // Find logs specifically for the selected task
  const selectedTaskLogs = selectedTask
    ? initialLogs.filter((l) => l.taskId === selectedTask.id)
    : [];

  const hasActiveFilters = !!(selectedPriorityFilter || selectedTagFilter || searchQuery);

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-65px)] overflow-hidden bg-[#080d1a]">
      {/* Board Secondary Filter Toolbar */}
      <div className="px-6 py-3 border-b border-slate-800/80 bg-slate-950/40 flex flex-wrap items-center justify-between gap-4">
        {/* Left: Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5 mr-1">
            <Filter className="w-3.5 h-3.5" />
            Filters:
          </span>

          {/* Priority filter selector */}
          <select
            value={selectedPriorityFilter || ''}
            onChange={(e) => setSelectedPriorityFilter(e.target.value ? e.target.value : null)}
            className="bg-slate-900 border border-slate-800 text-slate-300 rounded-lg px-2.5 py-1 text-xs outline-none hover:border-slate-700 cursor-pointer"
          >
            <option value="">All Priorities</option>
            <option value="URGENT">Urgent</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          {/* Tag filter selector */}
          <select
            value={selectedTagFilter || ''}
            onChange={(e) => setSelectedTagFilter(e.target.value ? e.target.value : null)}
            className="bg-slate-900 border border-slate-800 text-slate-300 rounded-lg px-2.5 py-1 text-xs outline-none hover:border-slate-700 cursor-pointer"
          >
            <option value="">All Tags</option>
            {tags.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              onClick={() => {
                setSelectedPriorityFilter(null);
                setSelectedTagFilter(null);
                setSearchQuery('');
              }}
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 ml-2 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20"
            >
              <X className="w-3 h-3" />
              Clear filters
            </button>
          )}
        </div>

        {/* Right: Board Stats */}
        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span>
            Total Tasks:{' '}
            <strong className="text-slate-200">
              {board.columns.reduce((acc, col) => acc + col.tasks.length, 0)}
            </strong>
          </span>
          <span className="w-1 h-1 rounded-full bg-slate-700" />
          <span>
            Columns: <strong className="text-slate-200">{board.columns.length}</strong>
          </span>
        </div>
      </div>

      {/* Main Drag-and-Drop Horizontal Canvas */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 overflow-x-auto p-6 flex gap-6 items-start">
          {board.columns.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              workspaceId={board.workspaceId}
              boardId={board.id}
              onSelectTask={handleOpenTask}
              onQuickAddTask={handleQuickAdd}
            />
          ))}

          {/* Add Column Button / Form */}
          <div className="w-72 shrink-0">
            {isAddingColumn ? (
              <form
                onSubmit={handleAddColumn}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-3 shadow-lg animate-in fade-in zoom-in-95"
              >
                <input
                  autoFocus
                  type="text"
                  value={newColumnTitle}
                  onChange={(e) => setNewColumnTitle(e.target.value)}
                  placeholder="e.g. QA Review"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-blue-500"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingColumn(false)}
                    className="px-3 py-1 text-xs text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-semibold"
                  >
                    Add Column
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={() => setIsAddingColumn(true)}
                className="w-full py-3 px-4 rounded-2xl border border-dashed border-slate-800 hover:border-slate-700 hover:bg-slate-900/50 text-slate-400 hover:text-slate-200 transition-all flex items-center justify-center gap-2 text-xs font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Column
              </button>
            )}
          </div>
        </div>
      </DragDropContext>

      {/* Task Details Modal */}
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

      {/* Create Task Dialog */}
      <AddTaskDialog
        isOpen={isAddTaskOpen}
        onClose={() => {
          setIsAddTaskOpen(false);
          setQuickAddColumnId(undefined);
        }}
        columns={board.columns}
        users={users}
        tags={tags}
        workspaceId={board.workspaceId}
        boardId={board.id}
        defaultColumnId={quickAddColumnId}
        onTaskCreated={() => {
          router.refresh();
        }}
      />

      {/* Slide-out Activity Log Drawer */}
      <ActivityDrawer logs={initialLogs} onSelectTask={handleOpenTaskById} />

      {/* Undo Toast Banner */}
      <ToastUndo toast={undoToast} onClose={() => setUndoToast(null)} />
    </div>
  );
}
