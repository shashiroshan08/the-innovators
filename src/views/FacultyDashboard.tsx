import { useApp } from '@/lib/store';
import { FACULTY_INFO } from '@/lib/mockData';
import {
  Radio,
  Users,
  CheckCircle2,
  TrendingUp,
  Clock,
  Monitor,
  KeyRound,
  Bluetooth,
  UserCheck,
  CalendarCheck,
  History,
  FileBarChart,
} from 'lucide-react';

export function FacultyDashboard() {
  const { students, checkIns, session, activities, setPage } = useApp();

  const present = checkIns.length;
  const absent = students.length - present;
  const attendancePct = students.length > 0 ? Math.round((present / students.length) * 100) : 0;

  const methodBreakdown = {
    qr: checkIns.filter((c) => c.method === 'Dynamic QR').length,
    pin: checkIns.filter((c) => c.method === 'Classroom PIN').length,
    ble: checkIns.filter((c) => c.method === 'BLE Proximity').length,
    manual: checkIns.filter((c) => c.method === 'In-Person Verified').length,
  };

  const stats = [
    { label: 'Session Status', value: session.active ? 'LIVE' : 'LOCKED', icon: Radio, color: session.active ? 'text-emerald-600' : 'text-slate-500' },
    { label: 'Students Present', value: `${present}/${students.length}`, icon: Users, color: 'text-[#1e3a8a]' },
    { label: 'Attendance Rate', value: `${attendancePct}%`, icon: TrendingUp, color: 'text-emerald-600' },
    { label: 'Absent Students', value: absent, icon: Clock, color: 'text-rose-600' },
  ];

  const quickActions = [
    { label: 'Live Attendance', icon: Radio, page: 'live-session' as const, desc: 'Start or monitor a live session' },
    { label: 'Duty & Exemptions', icon: CalendarCheck, page: 'duty-exemptions' as const, desc: 'Apply retroactive attendance' },
    { label: 'Attendance Reports', icon: FileBarChart, page: 'attendance-reports' as const, desc: 'View subject-wise reports' },
    { label: 'Session History', icon: History, page: 'session-history' as const, desc: 'Review past sessions' },
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
          <Users className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Faculty Dashboard</h2>
          <p className="text-sm text-slate-500">Welcome, {FACULTY_INFO.name} · {FACULTY_INFO.department}</p>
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
          <h3 className="mb-4 text-sm font-bold text-slate-800">Verification Method Breakdown</h3>
          <div className="space-y-3">
            {[
              { label: 'Dynamic QR', count: methodBreakdown.qr, icon: Monitor, color: 'bg-[#1e3a8a]' },
              { label: 'Classroom PIN', count: methodBreakdown.pin, icon: KeyRound, color: 'bg-blue-500' },
              { label: 'BLE Proximity', count: methodBreakdown.ble, icon: Bluetooth, color: 'bg-emerald-500' },
              { label: 'In-Person Verified', count: methodBreakdown.manual, icon: UserCheck, color: 'bg-amber-500' },
            ].map((m) => {
              const Icon = m.icon;
              const pct = present > 0 ? Math.round((m.count / present) * 100) : 0;
              return (
                <div key={m.label} className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="w-28 text-xs font-medium text-slate-600">{m.label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                    <div className={`h-full rounded-full ${m.color}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-8 text-right text-xs font-semibold text-slate-700">{m.count}</span>
                </div>
              );
            })}
          </div>
        </div>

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
      </div>

      <div className="mt-5 rounded-lg border border-slate-300 bg-white p-5 shadow-sm">
        <h3 className="mb-3 text-sm font-bold text-slate-800">Recent Activity</h3>
        {activities.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-400">No recent activity.</p>
        ) : (
          <div className="space-y-2">
            {activities.slice(0, 8).map((a) => (
              <div key={a.id} className="flex items-center gap-2 text-xs text-slate-500">
                <CheckCircle2 className="h-3 w-3 text-slate-300" />
                <span className="font-mono text-slate-400">{a.timestamp}</span>
                <span>{a.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
