import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Clean existing records in correct order
  await prisma.activityLog.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.subtask.deleteMany();
  await prisma.taskTag.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.task.deleteMany();
  await prisma.column.deleteMany();
  await prisma.board.deleteMany();
  await prisma.workspaceMember.deleteMany();
  await prisma.workspace.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create Users
  const alex = await prisma.user.create({
    data: {
      name: 'Alex Rivera',
      email: 'alex.rivera@company.io',
      role: 'ADMIN',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  });

  const sarah = await prisma.user.create({
    data: {
      name: 'Sarah Chen',
      email: 'sarah.chen@company.io',
      role: 'MEMBER',
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    },
  });

  const somchai = await prisma.user.create({
    data: {
      name: 'Somchai Dev',
      email: 'somchai.p@company.io',
      role: 'MEMBER',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
  });

  console.log('✅ Users created');

  // 3. Create Workspace
  const workspace = await prisma.workspace.create({
    data: {
      name: 'Acme Product Engineering',
      description: 'Central engineering workspace for core platform development and agile sprints.',
      members: {
        create: [
          { userId: alex.id, role: 'ADMIN' },
          { userId: sarah.id, role: 'MEMBER' },
          { userId: somchai.id, role: 'MEMBER' },
        ],
      },
    },
  });

  console.log('✅ Workspace created');

  // 4. Create Tags
  const tagFrontend = await prisma.tag.create({
    data: { name: 'Frontend', color: '#3B82F6' },
  });
  const tagBackend = await prisma.tag.create({
    data: { name: 'Backend', color: '#10B981' },
  });
  const tagSecurity = await prisma.tag.create({
    data: { name: 'Security', color: '#EF4444' },
  });
  const tagDesign = await prisma.tag.create({
    data: { name: 'UI/UX', color: '#8B5CF6' },
  });
  const tagDevOps = await prisma.tag.create({
    data: { name: 'DevOps', color: '#F59E0B' },
  });

  // 5. Create Board
  const board = await prisma.board.create({
    data: {
      title: 'Sprint 24: Core Platform & Cloud Scale',
      description: 'Two-week sprint focused on performance optimization, audit logging, and responsive UX.',
      workspaceId: workspace.id,
    },
  });

  // 6. Create Columns
  const colBacklog = await prisma.column.create({
    data: { title: 'Backlog', order: 0, boardId: board.id },
  });
  const colTodo = await prisma.column.create({
    data: { title: 'To Do', order: 1, boardId: board.id },
  });
  const colInProgress = await prisma.column.create({
    data: { title: 'In Progress', order: 2, boardId: board.id },
  });
  const colDone = await prisma.column.create({
    data: { title: 'Done', order: 3, boardId: board.id },
  });

  console.log('✅ Columns created');

  // 7. Create Tasks with Subtasks & GitHub Metadata
  const task1 = await prisma.task.create({
    data: {
      title: 'Implement Multi-factor Authentication (MFA)',
      description: 'Add TOTP authentication support with QR code enrollment and backup recovery codes.',
      order: 0,
      priority: 'URGENT',
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      columnId: colTodo.id,
      creatorId: alex.id,
      assigneeId: somchai.id,
      branchName: 'feat/mfa-totp-auth',
      prNumber: 42,
      prStatus: 'OPEN',
      tags: {
        create: [{ tagId: tagSecurity.id }, { tagId: tagBackend.id }],
      },
      subtasks: {
        create: [
          { title: 'Generate TOTP secret and QR code generator', isCompleted: true },
          { title: 'Design 2FA verification dialog modal', isCompleted: true },
          { title: 'Implement emergency recovery codes generation', isCompleted: false },
          { title: 'Write integration test for invalid tokens', isCompleted: false },
        ],
      },
    },
  });

  const task2 = await prisma.task.create({
    data: {
      title: 'Refactor Kanban Board with Optimistic Drag & Drop',
      description: 'Upgrade the UI using @hello-pangea/dnd with instantaneous visual updates and server-side sync.',
      order: 0,
      priority: 'HIGH',
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      columnId: colInProgress.id,
      creatorId: alex.id,
      assigneeId: sarah.id,
      branchName: 'feat/optimistic-dnd-kanban',
      prNumber: 45,
      prStatus: 'OPEN',
      tags: {
        create: [{ tagId: tagFrontend.id }, { tagId: tagDesign.id }],
      },
      subtasks: {
        create: [
          { title: 'Setup @hello-pangea/dnd DragDropContext', isCompleted: true },
          { title: 'Implement intra-column and cross-column reorder', isCompleted: true },
          { title: 'Add 5-second Undo Toast notification', isCompleted: true },
        ],
      },
    },
  });

  const task3 = await prisma.task.create({
    data: {
      title: 'Design Dark Mode Design Tokens & Glassmorphism Theme',
      description: 'Establish unified slate color palette, CSS variables, and accessible high-contrast borders.',
      order: 1,
      priority: 'MEDIUM',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      columnId: colInProgress.id,
      creatorId: sarah.id,
      assigneeId: sarah.id,
      branchName: 'design/glassmorphism-theme',
      tags: {
        create: [{ tagId: tagDesign.id }],
      },
      subtasks: {
        create: [
          { title: 'Define CSS variables for slate colors', isCompleted: true },
          { title: 'Configure backdrop-blur glass panels', isCompleted: true },
        ],
      },
    },
  });

  const task4 = await prisma.task.create({
    data: {
      title: 'Setup Database Audit Logging Architecture',
      description: 'Create an event stream to track every action (create, move, assign, comment) with JSON diffs.',
      order: 0,
      priority: 'HIGH',
      dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      columnId: colDone.id,
      creatorId: somchai.id,
      assigneeId: somchai.id,
      branchName: 'feat/audit-log-stream',
      prNumber: 38,
      prStatus: 'MERGED',
      tags: {
        create: [{ tagId: tagBackend.id }],
      },
      subtasks: {
        create: [
          { title: 'Create ActivityLog Prisma model', isCompleted: true },
          { title: 'Build centralized logActivity helper', isCompleted: true },
          { title: 'Design slide-over ActivityDrawer', isCompleted: true },
        ],
      },
    },
  });

  const task5 = await prisma.task.create({
    data: {
      title: 'Implement Redis Caching for Workspace Metrics',
      description: 'Cache board statistics and member activity counts with 60-second TTL to reduce DB load.',
      order: 0,
      priority: 'LOW',
      dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      columnId: colBacklog.id,
      creatorId: somchai.id,
      assigneeId: null,
      branchName: 'infra/redis-cache',
      tags: {
        create: [{ tagId: tagBackend.id }, { tagId: tagDevOps.id }],
      },
      subtasks: {
        create: [
          { title: 'Setup Upstash Redis client', isCompleted: false },
          { title: 'Cache board metric aggregation queries', isCompleted: false },
        ],
      },
    },
  });

  // 8. Add Comments
  await prisma.comment.create({
    data: {
      content: 'Drafted the initial schema and migration. Ready for PR review!',
      taskId: task4.id,
      userId: somchai.id,
    },
  });

  await prisma.comment.create({
    data: {
      content: 'Great work! Tested on staging and performance is well within SLA.',
      taskId: task4.id,
      userId: alex.id,
    },
  });

  await prisma.comment.create({
    data: {
      content: 'Optimistic UI update algorithm is working seamlessly with zero layout jump.',
      taskId: task2.id,
      userId: sarah.id,
    },
  });

  // 9. Initial Activity Logs
  const activities = [
    {
      action: 'CREATE_TASK',
      entityTitle: 'Setup Database Audit Logging Architecture',
      entityType: 'TASK',
      details: JSON.stringify({ priority: 'HIGH', column: 'Backlog' }),
      userId: somchai.id,
      workspaceId: workspace.id,
      boardId: board.id,
      taskId: task4.id,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    },
    {
      action: 'MOVE_TASK',
      entityTitle: 'Setup Database Audit Logging Architecture',
      entityType: 'TASK',
      details: JSON.stringify({ from: 'In Progress', to: 'Done' }),
      userId: somchai.id,
      workspaceId: workspace.id,
      boardId: board.id,
      taskId: task4.id,
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
    {
      action: 'CREATE_TASK',
      entityTitle: 'Refactor Kanban Board with Optimistic Drag & Drop',
      entityType: 'TASK',
      details: JSON.stringify({ priority: 'HIGH', column: 'To Do' }),
      userId: alex.id,
      workspaceId: workspace.id,
      boardId: board.id,
      taskId: task2.id,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      action: 'ASSIGN_TASK',
      entityTitle: 'Refactor Kanban Board with Optimistic Drag & Drop',
      entityType: 'TASK',
      details: JSON.stringify({ assignedTo: 'Sarah Chen' }),
      userId: alex.id,
      workspaceId: workspace.id,
      boardId: board.id,
      taskId: task2.id,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 + 3600000),
    },
    {
      action: 'MOVE_TASK',
      entityTitle: 'Refactor Kanban Board with Optimistic Drag & Drop',
      entityType: 'TASK',
      details: JSON.stringify({ from: 'To Do', to: 'In Progress' }),
      userId: sarah.id,
      workspaceId: workspace.id,
      boardId: board.id,
      taskId: task2.id,
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    },
    {
      action: 'CREATE_TASK',
      entityTitle: 'Implement Multi-factor Authentication (MFA)',
      entityType: 'TASK',
      details: JSON.stringify({ priority: 'URGENT', column: 'To Do' }),
      userId: alex.id,
      workspaceId: workspace.id,
      boardId: board.id,
      taskId: task1.id,
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    },
  ];

  for (const act of activities) {
    await prisma.activityLog.create({ data: act });
  }

  console.log('✅ Activity Logs seeded');
  console.log('🚀 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
