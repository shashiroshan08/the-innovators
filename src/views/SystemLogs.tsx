import { useApp } from '@/lib/store';
import { Terminal, Activity } from 'lucide-react';

export function SystemLogs() {
  const { activities } = useApp();

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
          <Terminal className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">System Logs</h2>
          <p className="text-sm text-slate-500">Audit trail of all system and user activities</p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-300 bg-slate-900 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-700 px-5 py-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-semibold text-slate-300">Activity Log</span>
          </div>
          <span className="text-[10px] font-mono text-slate-500">{activities.length} entries</span>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-4 font-mono text-xs">
          {activities.length === 0 ? (
            <p className="py-8 text-center text-slate-500">No system activity recorded yet.</p>
          ) : (
            <div className="space-y-1.5">
              {activities.map((a) => (
                <div key={a.id} className="flex items-start gap-3 rounded px-2 py-1.5 hover:bg-slate-800">
                  <span className="shrink-0 text-emerald-400">[{a.timestamp}]</span>
                  <span className="text-slate-300">{a.message}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Total Events</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">{activities.length}</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Session Events</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">
            {activities.filter((a) => a.message.toLowerCase().includes('session')).length}
          </p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Override Events</p>
          <p className="mt-2 text-2xl font-bold text-slate-800">
            {activities.filter((a) => a.message.toLowerCase().includes('override') || a.message.toLowerCase().includes('retroactive')).length}
          </p>
        </div>
      </div>
    </div>
  );
}
