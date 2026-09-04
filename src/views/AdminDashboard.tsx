import { useApp } from '@/lib/store';
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  ShieldAlert,
  Bot,
  Radio,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export function AdminDashboard() {
  const { students, calls, checkIns, proxyRecords, session, setPage } = useApp();

  const attendanceRate = students.length > 0
    ? Math.round(students.reduce((sum, s) => sum + s.attendancePct, 0) / students.length)
    : 0;
  const proxiesBlocked = proxyRecords.filter((p) => p.status === 'Blocked').length;
  const proxiesSuspicious = proxyRecords.filter((p) => p.status === 'Suspicious').length;
  const activeCalls = calls.filter((c) => !c.status.includes('Locked') && !c.status.includes('Connected')).length;

  const stats = [
    { label: 'Campus Attendance Rate', value: `${attendanceRate}%`, icon: TrendingUp, color: 'text-emerald-600' },
    { label: 'Total Students', value: students.length, icon: Users, color: 'text-[#1e3a8a]' },
    { label: 'Blocked Proxies', value: proxiesBlocked, icon: ShieldAlert, color: 'text-rose-600' },
    { label: 'Active AI Calls', value: activeCalls, icon: Bot, color: 'text-amber-600' },
  ];

  const quickActions = [
    { label: 'Attendance Analytics', icon: TrendingUp, page: 'attendance-analytics' as const, desc: 'Department-wise trends' },
    { label: 'Guardian Escalation', icon: Bot, page: 'guardian-escalation' as const, desc: 'AI call dispatch & status' },
    { label: 'Proxy Detection', icon: ShieldAlert, page: 'proxy-detection' as const, desc: 'Spoofed contact alerts' },
    { label: 'System Logs', icon: Radio, page: 'system-logs' as const, desc: 'Activity audit trail' },
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
          <LayoutDashboard className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Admin Dashboard</h2>
          <p className="text-sm text-slate-500">System-wide attendance, proxy and escalation overview</p>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Icon className={`h-4 w-4 ${s.color}`} />
                {s.label}
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-800">{s.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-bold text-slate-800">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            {quickActions.map((a) => {
              const Icon = a.icon;
              return (
                <button
                  key={a.label}
                  onClick={() => setPage(a.page)}
                  className="flex flex-col items-start gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 text-left transition-colors hover:border-slate-300 hover:bg-white"
                >
                  <Icon className="h-5 w-5 text-[#1e3a8a]" />
                  <p className="text-xs font-semibold text-slate-700">{a.label}</p>
                  <p className="text-[10px] text-slate-400">{a.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-bold text-slate-800">System Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5">
              <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <Radio className="h-3.5 w-3.5 text-slate-400" /> Attendance Session
              </span>
              <span className={`text-xs font-semibold ${session.active ? 'text-emerald-600' : 'text-slate-400'}`}>
                {session.active ? 'LIVE' : 'INACTIVE'}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5">
              <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <CheckCircle2 className="h-3.5 w-3.5 text-slate-400" /> Check-ins Today
              </span>
              <span className="text-xs font-semibold text-slate-700">{checkIns.length}</span>
            </div>
            <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5">
              <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <AlertCircle className="h-3.5 w-3.5 text-slate-400" /> Suspicious Activities
              </span>
              <span className="text-xs font-semibold text-amber-600">{proxiesSuspicious}</span>
            </div>
            <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5">
              <span className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <ShieldAlert className="h-3.5 w-3.5 text-slate-400" /> Blocked Accounts
              </span>
              <span className="text-xs font-semibold text-rose-600">{proxiesBlocked}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
