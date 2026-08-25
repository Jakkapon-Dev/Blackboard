import { prisma } from './prisma';

export type LogActivityParams = {
  action:
    | 'CREATE_TASK'
    | 'UPDATE_TASK'
    | 'DELETE_TASK'
    | 'MOVE_TASK'
    | 'ASSIGN_TASK'
    | 'CREATE_COLUMN'
    | 'DELETE_COLUMN'
    | 'UPDATE_COLUMN'
    | 'ADD_COMMENT';
  entityTitle: string;
  entityType: 'TASK' | 'COLUMN' | 'BOARD' | 'WORKSPACE';
  details?: Record<string, unknown>;
  userId: string;
  workspaceId: string;
  boardId?: string;
  taskId?: string;
};

export async function logActivity(params: LogActivityParams) {
  try {
    return await prisma.activityLog.create({
      data: {
        action: params.action,
        entityTitle: params.entityTitle,
        entityType: params.entityType,
        details: params.details ? JSON.stringify(params.details) : null,
        userId: params.userId,
        workspaceId: params.workspaceId,
        boardId: params.boardId,
        taskId: params.taskId,
      },
      include: {
        user: true,
      },
    });
  } catch (error) {
    console.error('Failed to write activity log:', error);
    return null;
  }
}
