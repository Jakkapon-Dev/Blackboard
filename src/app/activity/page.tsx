import { getWorkspace, getAllUsers, getActivityLogs } from '@/actions/board-actions';
import { ActivityClient } from './activity-client';
import { Sidebar } from '@/components/layout/sidebar';

export const dynamic = 'force-dynamic';

export default async function ActivityPage() {
  const [workspace, users, logs] = await Promise.all([
    getWorkspace(),
    getAllUsers(),
    getActivityLogs({ limit: 100 }),
  ]);

  if (!workspace) return null;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      <Sidebar workspace={workspace} />
      <ActivityClient
        initialLogs={logs}
        users={users}
        workspace={workspace}
      />
    </div>
  );
}
