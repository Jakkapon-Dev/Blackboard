'use server';

import { prisma } from '@/lib/prisma';
import { logActivity } from '@/lib/activity-logger';
import { revalidatePath } from 'next/cache';

export async function createColumn(data: {
  title: string;
  boardId: string;
  workspaceId: string;
  userId: string;
}) {
  try {
    const highestCol = await prisma.column.findFirst({
      where: { boardId: data.boardId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const newOrder = highestCol ? highestCol.order + 1 : 0;

    const column = await prisma.column.create({
      data: {
        title: data.title,
        order: newOrder,
        boardId: data.boardId,
      },
    });

    await logActivity({
      action: 'CREATE_COLUMN',
      entityTitle: column.title,
      entityType: 'COLUMN',
      userId: data.userId,
      workspaceId: data.workspaceId,
      boardId: data.boardId,
    });

    revalidatePath('/');
    return { success: true, column };
  } catch (error: any) {
    console.error('Error creating column:', error);
    return { success: false, error: error.message };
  }
}

export async function renameColumn(data: {
  columnId: string;
  title: string;
  boardId: string;
  workspaceId: string;
  userId: string;
}) {
  try {
    const existing = await prisma.column.findUnique({
      where: { id: data.columnId },
    });

    if (!existing) {
      return { success: false, error: 'Column not found' };
    }

    const updated = await prisma.column.update({
      where: { id: data.columnId },
      data: { title: data.title },
    });

    await logActivity({
      action: 'UPDATE_COLUMN',
      entityTitle: updated.title,
      entityType: 'COLUMN',
      details: {
        from: existing.title,
        to: updated.title,
      },
      userId: data.userId,
      workspaceId: data.workspaceId,
      boardId: data.boardId,
    });

    revalidatePath('/');
    return { success: true, column: updated };
  } catch (error: any) {
    console.error('Error renaming column:', error);
    return { success: false, error: error.message };
  }
}

export async function deleteColumn(data: {
  columnId: string;
  boardId: string;
  workspaceId: string;
  userId: string;
}) {
  try {
    const column = await prisma.column.findUnique({
      where: { id: data.columnId },
    });

    if (!column) {
      return { success: false, error: 'Column not found' };
    }

    await prisma.column.delete({
      where: { id: data.columnId },
    });

    await logActivity({
      action: 'DELETE_COLUMN',
      entityTitle: column.title,
      entityType: 'COLUMN',
      userId: data.userId,
      workspaceId: data.workspaceId,
      boardId: data.boardId,
    });

    revalidatePath('/');
    return { success: true };
  } catch (error: any) {
    console.error('Error deleting column:', error);
    return { success: false, error: error.message };
  }
}
