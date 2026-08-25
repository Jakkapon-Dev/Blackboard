import { ActivityLog, Board, Column, Comment, Subtask, Tag, Task, User, Workspace } from '@prisma/client';

export type TaskWithDetails = Task & {
  assignee: User | null;
  creator: User;
  tags: { tag: Tag }[];
  comments: (Comment & { user: User })[];
  subtasks: Subtask[];
};

export type ColumnWithTasks = Column & {
  tasks: TaskWithDetails[];
};

export type BoardWithDetails = Board & {
  workspace: Workspace;
  columns: ColumnWithTasks[];
};

export type ActivityLogWithUser = ActivityLog & {
  user: User;
  task?: Task | null;
};

export type CurrentUserContext = {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
};
