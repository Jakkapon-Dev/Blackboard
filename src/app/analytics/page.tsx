import { getWorkspace, getBoardWithData, getAllUsers } from '@/actions/board-actions';
import { AnalyticsClient } from './analytics-client';
import { Sidebar } from '@/components/layout/sidebar';

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const [workspace, board, users] = await Promise.all([
    getWorkspace(),
    getBoardWithData(),
    getAllUsers(),
  ]);

  if (!workspace || !board) return null;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      <Sidebar workspace={workspace} />
      <AnalyticsClient board={board} users={users} />
    </div>
  );
}
