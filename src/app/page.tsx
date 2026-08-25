import { getWorkspace, getBoardWithData, getAllUsers, getAllTags, getActivityLogs } from '@/actions/board-actions';
import { KanbanBoard } from '@/components/kanban/board';
import { AppHeader } from '@/components/layout/header';
import { Sidebar } from '@/components/layout/sidebar';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [workspace, board, users, tags, initialLogs] = await Promise.all([
    getWorkspace(),
    getBoardWithData(),
    getAllUsers(),
    getAllTags(),
    getActivityLogs({ limit: 40 }),
  ]);

  if (!workspace || !board) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-slate-300">
        <p>No workspace or board found. Please run seed script.</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar workspace={workspace} />

      {/* Main Board Container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AppHeader
          workspace={workspace}
          board={board}
          users={users}
          allTags={tags}
        />
        <KanbanBoard
          initialBoard={board}
          users={users}
          tags={tags}
          initialLogs={initialLogs}
        />
      </div>
    </div>
  );
}
