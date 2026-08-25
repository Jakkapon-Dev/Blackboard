'use server';

import { prisma } from '@/lib/prisma';
import { logActivity } from '@/lib/activity-logger';
import { revalidatePath } from 'next/cache';

export async function createTask(data: {
  title: string;
  description?: string;
  columnId: string;
  priority: string;
  dueDate?: string;
  assigneeId?: string;
  tagIds?: string[];
  branchName?: string;
  prNumber?: number;
  prStatus?: string;
  userId: string;
  workspaceId: string;
  boardId: string;
}) {
  try {
    // 1. Find current highest order in column
    const highestTask = await prisma.task.findFirst({
      where: { columnId: data.columnId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const newOrder = highestTask ? highestTask.order + 1 : 0;

    // 2. Get Column title for audit log
    const column = await prisma.column.findUnique({
      where: { id: data.columnId },
      select: { title: true },
    });

    // 3. Create task with optional tags
    const task = await prisma.task.create({
      data: {
        title: data.title,
        description: data.description,
        order: newOrder,
        priority: data.priority || 'MEDIUM',
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        columnId: data.columnId,
        creatorId: data.userId,
        assigneeId: data.assigneeId || null,
        branchName: data.branchName || null,
        prNumber: data.prNumber || null,
        prStatus: data.prStatus || null,
        tags: data.tagIds && data.tagIds.length > 0
          ? {
              create: data.tagIds.map((tagId) => ({ tagId })),
            }
          : undefined,
      },
      include: {
        assignee: true,
        tags: { include: { tag: true } },
        subtasks: true,
      },
    });

    // 4. Log Activity
    await logActivity({
      action: 'CREATE_TASK',
      entityTitle: task.title,
      entityType: 'TASK',
      details: {
        column: column?.title || 'Unknown Column',
        priority: task.priority,
        assignedTo: task.assignee?.name || 'Unassigned',
      },
      userId: data.userId,
      workspaceId: data.workspaceId,
      boardId: data.boardId,
      taskId: task.id,
    });

    revalidatePath('/');
    return { success: true, task };
  } catch (error: any) {
    console.error('Error creating task:', error);
    return { success: false, error: error.message };
  }
}

export async function moveTask(data: {
  taskId: string;
  sourceColumnId: string;
  destinationColumnId: string;
  sourceIndex: number;
  destinationIndex: number;
  userId: string;
  workspaceId: string;
  boardId: string;
}) {
  try {
    const { taskId, sourceColumnId, destinationColumnId, sourceIndex, destinationIndex } = data;

    // Fetch column titles & task for activity log
    const [task, sourceCol, destCol] = await Promise.all([
      prisma.task.findUnique({ where: { id: taskId } }),
      prisma.column.findUnique({ where: { id: sourceColumnId } }),
      prisma.column.findUnique({ where: { id: destinationColumnId } }),
    ]);

    if (!task || !sourceCol || !destCol) {
      return { success: false, error: 'Task or Columns not found' };
    }

    // Handle Intra-column or Cross-column movement
    if (sourceColumnId === destinationColumnId) {
      // Intra-column reorder
      const tasks = await prisma.task.findMany({
        where: { columnId: sourceColumnId },
        orderBy: { order: 'asc' },
      });

      const updatedTasks = Array.from(tasks);
      const [movedTask] = updatedTasks.splice(sourceIndex, 1);
      updatedTasks.splice(destinationIndex, 0, movedTask);

      await prisma.$transaction(
        updatedTasks.map((t, idx) =>
          prisma.task.update({
            where: { id: t.id },
            data: { order: idx },
          })
        )
      );
    } else {
      // Cross-column movement
      const sourceTasks = await prisma.task.findMany({
        where: { columnId: sourceColumnId },
        orderBy: { order: 'asc' },
      });

      const destTasks = await prisma.task.findMany({
        where: { columnId: destinationColumnId },
        orderBy: { order: 'asc' },
      });

      const [movedTask] = sourceTasks.splice(sourceIndex, 1);
      destTasks.splice(destinationIndex, 0, movedTask);

      await prisma.$transaction([
        // Update moved task column and order
        prisma.task.update({
          where: { id: taskId },
          data: {
            columnId: destinationColumnId,
            order: destinationIndex,
          },
        }),
        // Re-index source column
        ...sourceTasks.map((t, idx) =>
          prisma.task.update({
            where: { id: t.id },
            data: { order: idx },
          })
        ),
        // Re-index dest column
        ...destTasks.map((t, idx) =>
          prisma.task.update({
            where: { id: t.id },
            data: { order: idx },
          })
        ),
      ]);

      // Record Activity Log on cross-column move
      await logActivity({
        action: 'MOVE_TASK',
        entityTitle: task.title,
        entityType: 'TASK',
        details: {
          from: sourceCol.title,
          to: destCol.title,
        },
        userId: data.userId,
        workspaceId: data.workspaceId,
        boardId: data.boardId,
        taskId: task.id,
      });
    }

    revalidatePath('/');
    return { success: true };
  } catch (error: any) {
    console.error('Error moving task:', error);
    return { success: false, error: error.message };
  }
}

export async function updateTask(data: {
  taskId: string;
  title: string;
  description?: string;
  priority: string;
  dueDate?: string | null;
  assigneeId?: string | null;
  tagIds?: string[];
  branchName?: string | null;
  prNumber?: number | null;
  prStatus?: string | null;
  userId: string;
  workspaceId: string;
  boardId: string;
}) {
  try {
    const existing = await prisma.task.findUnique({
      where: { id: data.taskId },
      include: { assignee: true },
    });

    if (!existing) {
      return { success: false, error: 'Task not found' };
    }

    // Delete existing tags and recreate if tagIds provided
    if (data.tagIds !== undefined) {
      await prisma.taskTag.deleteMany({
        where: { taskId: data.taskId },
      });
    }

    const updatedTask = await prisma.task.update({
      where: { id: data.taskId },
      data: {
        title: data.title,
        description: data.description,
        priority: data.priority,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        assigneeId: data.assigneeId !== undefined ? data.assigneeId : existing.assigneeId,
        branchName: data.branchName !== undefined ? data.branchName : existing.branchName,
        prNumber: data.prNumber !== undefined ? data.prNumber : existing.prNumber,
        prStatus: data.prStatus !== undefined ? data.prStatus : existing.prStatus,
        tags: data.tagIds !== undefined && data.tagIds.length > 0
          ? {
              create: data.tagIds.map((tagId) => ({ tagId })),
            }
          : undefined,
      },
      include: {
        assignee: true,
      },
    });

    // Check if assignee changed
    if (data.assigneeId !== undefined && data.assigneeId !== existing.assigneeId) {
      await logActivity({
        action: 'ASSIGN_TASK',
        entityTitle: updatedTask.title,
        entityType: 'TASK',
        details: {
          previousAssignee: existing.assignee?.name || 'Unassigned',
          newAssignee: updatedTask.assignee?.name || 'Unassigned',
        },
        userId: data.userId,
        workspaceId: data.workspaceId,
        boardId: data.boardId,
        taskId: updatedTask.id,
      });
    } else {
      await logActivity({
        action: 'UPDATE_TASK',
        entityTitle: updatedTask.title,
        entityType: 'TASK',
        details: {
          priority: updatedTask.priority,
          hasDueDate: !!updatedTask.dueDate,
        },
        userId: data.userId,
        workspaceId: data.workspaceId,
        boardId: data.boardId,
        taskId: updatedTask.id,
      });
    }

    revalidatePath('/');
    return { success: true, task: updatedTask };
  } catch (error: any) {
    console.error('Error updating task:', error);
    return { success: false, error: error.message };
  }
}

export async function deleteTask(data: {
  taskId: string;
  userId: string;
  workspaceId: string;
  boardId: string;
}) {
  try {
    const task = await prisma.task.findUnique({
      where: { id: data.taskId },
    });

    if (!task) {
      return { success: false, error: 'Task not found' };
    }

    await prisma.task.delete({
      where: { id: data.taskId },
    });

    await logActivity({
      action: 'DELETE_TASK',
      entityTitle: task.title,
      entityType: 'TASK',
      details: {
        priority: task.priority,
      },
      userId: data.userId,
      workspaceId: data.workspaceId,
      boardId: data.boardId,
      taskId: undefined, // Task is deleted, foreign key set null
    });

    revalidatePath('/');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting task:', error);
    return { success: false, error: error.message };
  }
}

export async function addComment(data: {
  taskId: string;
  content: string;
  userId: string;
  workspaceId: string;
  boardId: string;
}) {
  try {
    const comment = await prisma.comment.create({
      data: {
        content: data.content,
        taskId: data.taskId,
        userId: data.userId,
      },
      include: {
        user: true,
      },
    });

    const task = await prisma.task.findUnique({
      where: { id: data.taskId },
      select: { title: true },
    });

    await logActivity({
      action: 'ADD_COMMENT',
      entityTitle: task?.title || 'Task',
      entityType: 'TASK',
      details: {
        snippet: data.content.length > 50 ? data.content.substring(0, 50) + '...' : data.content,
      },
      userId: data.userId,
      workspaceId: data.workspaceId,
      boardId: data.boardId,
      taskId: data.taskId,
    });

    revalidatePath('/');
    return { success: true, comment };
  } catch (error: any) {
    console.error('Error adding comment:', error);
    return { success: false, error: error.message };
  }
}

export async function addSubtask(data: {
  taskId: string;
  title: string;
  userId: string;
  workspaceId: string;
  boardId: string;
}) {
  try {
    const subtask = await prisma.subtask.create({
      data: {
        taskId: data.taskId,
        title: data.title,
        isCompleted: false,
      },
    });

    const task = await prisma.task.findUnique({
      where: { id: data.taskId },
      select: { title: true },
    });

    await logActivity({
      action: 'UPDATE_TASK',
      entityTitle: task?.title || 'Task',
      entityType: 'TASK',
      details: {
        addedSubtask: data.title,
      },
      userId: data.userId,
      workspaceId: data.workspaceId,
      boardId: data.boardId,
      taskId: data.taskId,
    });

    revalidatePath('/');
    return { success: true, subtask };
  } catch (error: any) {
    console.error('Error adding subtask:', error);
    return { success: false, error: error.message };
  }
}

export async function toggleSubtask(data: {
  subtaskId: string;
  isCompleted: boolean;
  taskId: string;
  userId: string;
  workspaceId: string;
  boardId: string;
}) {
  try {
    const subtask = await prisma.subtask.update({
      where: { id: data.subtaskId },
      data: { isCompleted: data.isCompleted },
    });

    const task = await prisma.task.findUnique({
      where: { id: data.taskId },
      select: { title: true },
    });

    await logActivity({
      action: 'UPDATE_TASK',
      entityTitle: task?.title || 'Task',
      entityType: 'TASK',
      details: {
        subtask: subtask.title,
        status: data.isCompleted ? 'Completed' : 'Uncompleted',
      },
      userId: data.userId,
      workspaceId: data.workspaceId,
      boardId: data.boardId,
      taskId: data.taskId,
    });

    revalidatePath('/');
    return { success: true, subtask };
  } catch (error: any) {
    console.error('Error toggling subtask:', error);
    return { success: false, error: error.message };
  }
}

export async function deleteSubtask(data: {
  subtaskId: string;
  taskId: string;
  userId: string;
  workspaceId: string;
  boardId: string;
}) {
  try {
    await prisma.subtask.delete({
      where: { id: data.subtaskId },
    });

    revalidatePath('/');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting subtask:', error);
    return { success: false, error: error.message };
  }
}
