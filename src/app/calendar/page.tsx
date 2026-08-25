import { getWorkspace, getBoardWithData, getAllUsers, getAllTags, getActivityLogs } from '@/actions/board-actions';
import { CalendarClient } from './calendar-client';
import { Sidebar } from '@/components/layout/sidebar';

export const dynamic = 'force-dynamic';

export default async function CalendarPage() {
  const [workspace, board, users, tags, logs] = await Promise.all([
    getWorkspace(),
    getBoardWithData(),
    getAllUsers(),
    getAllTags(),
    getActivityLogs({ limit: 50 }),
  ]);

  if (!workspace || !board) return null;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      <Sidebar workspace={workspace} />
      <CalendarClient
        board={board}
        users={users}
        tags={tags}
        initialLogs={logs}
      />
    </div>
  );
}
