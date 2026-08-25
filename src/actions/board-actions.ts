'use server';

import { prisma } from '@/lib/prisma';
import { BoardWithDetails, ActivityLogWithUser } from '@/lib/types';
import { revalidatePath } from 'next/cache';

export async function getWorkspace() {
  const workspace = await prisma.workspace.findFirst({
    include: {
      members: {
        include: {
          user: true,
        },
      },
      boards: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  return workspace;
}

export async function getAllUsers() {
  return await prisma.user.findMany({
    orderBy: { name: 'asc' },
  });
}

export async function getBoardWithData(boardId?: string): Promise<BoardWithDetails | null> {
  let queryBoard;
  
  if (boardId) {
    queryBoard = await prisma.board.findUnique({
      where: { id: boardId },
      include: {
        workspace: true,
        columns: {
          orderBy: { order: 'asc' },
          include: {
            tasks: {
              orderBy: { order: 'asc' },
              include: {
                assignee: true,
                creator: true,
                tags: {
                  include: {
                    tag: true,
                  },
                },
                comments: {
                  orderBy: { createdAt: 'desc' },
                  include: {
                    user: true,
                  },
                },
                subtasks: {
                  orderBy: { createdAt: 'asc' },
                },
              },
            },
          },
        },
      },
    });
  } else {
    queryBoard = await prisma.board.findFirst({
      include: {
        workspace: true,
        columns: {
          orderBy: { order: 'asc' },
          include: {
            tasks: {
              orderBy: { order: 'asc' },
              include: {
                assignee: true,
                creator: true,
                tags: {
                  include: {
                    tag: true,
                  },
                },
                comments: {
                  orderBy: { createdAt: 'desc' },
                  include: {
                    user: true,
                  },
                },
                subtasks: {
                  orderBy: { createdAt: 'asc' },
                },
              },
            },
          },
        },
      },
    });
  }

  return queryBoard as BoardWithDetails | null;
}

export async function getAllTags() {
  return await prisma.tag.findMany({
    orderBy: { name: 'asc' },
  });
}

export async function getActivityLogs(params?: {
  workspaceId?: string;
  boardId?: string;
  taskId?: string;
  userId?: string;
  action?: string;
  limit?: number;
}): Promise<ActivityLogWithUser[]> {
  const whereClause: any = {};
  if (params?.workspaceId) whereClause.workspaceId = params.workspaceId;
  if (params?.boardId) whereClause.boardId = params.boardId;
  if (params?.taskId) whereClause.taskId = params.taskId;
  if (params?.userId) whereClause.userId = params.userId;
  if (params?.action) whereClause.action = params.action;

  const logs = await prisma.activityLog.findMany({
    where: whereClause,
    orderBy: { createdAt: 'desc' },
    take: params?.limit || 50,
    include: {
      user: true,
      task: true,
    },
  });

  return logs as ActivityLogWithUser[];
}
