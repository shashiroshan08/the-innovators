import { useAuth } from '@/lib/auth';
import { useApp } from '@/lib/store';
import {
  User,
  Hash,
  Building2,
  GraduationCap,
  Radio,
  CalendarCheck,
  FileBarChart,
  History,
  BookOpen,
  Users,
} from 'lucide-react';

export function TeacherDashboard() {
  const { profile } = useAuth();
  const { setPage } = useApp();

  if (!profile) return null;

  const initials = profile.full_name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const subjects = profile.assigned_subjects ?? [];

  const quickActions = [
    { label: 'Live Attendance', icon: Radio, page: 'live-session' as const, desc: 'Start or monitor a live session' },
    { label: 'Duty & Exemptions', icon: CalendarCheck, page: 'duty-exemptions' as const, desc: 'Apply retroactive attendance' },
    { label: 'Attendance Reports', icon: FileBarChart, page: 'attendance-reports' as const, desc: 'View subject-wise reports' },
    { label: 'Session History', icon: History, page: 'session-history' as const, desc: 'Review past sessions' },
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      {/* Profile header */}
      <div className="mb-5 flex flex-col gap-4 rounded-lg border border-slate-300 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#1e3a8a] text-xl font-bold text-white">
          {initials}
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-bold text-slate-800">{profile.full_name}</h2>
          <p className="text-sm text-slate-500">{profile.email}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#1e3a8a] ring-1 ring-blue-200">
              <Hash className="h-3 w-3" /> {profile.teacher_id}
            </span>
            <span className="flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              <Building2 className="h-3 w-3" /> {profile.department}
            </span>
            {profile.designation && (
              <span className="flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                <User className="h-3 w-3" /> {profile.designation}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="mb-5">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {quickActions.map((a) => {
            const Icon = a.icon;
            return (
              <button
                key={a.label}
                onClick={() => setPage(a.page)}
                className="flex flex-col items-start gap-2 rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm transition-all hover:border-[#1e3a8a] hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 ring-1 ring-blue-200">
                  <Icon className="h-5 w-5 text-[#1e3a8a]" />
                </div>
                <p className="text-sm font-semibold text-slate-700">{a.label}</p>
                <p className="text-[10px] text-slate-400">{a.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Assigned subjects */}
      <div className="rounded-lg border border-slate-300 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
          <BookOpen className="h-4 w-4 text-[#1e3a8a]" />
          <h3 className="text-sm font-bold text-slate-800">Assigned Subjects / Classes</h3>
        </div>
        {subjects.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8">
            <BookOpen className="h-8 w-8 text-slate-200" />
            <p className="text-sm text-slate-400">No subjects assigned yet. Contact the administrator.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
                  <GraduationCap className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">{subject}</p>
                  <p className="text-xs text-slate-400">Computer Science & Engineering</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats row */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Users className="h-4 w-4 text-[#1e3a8a]" /> Total Students
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">20</p>
          <p className="mt-1 text-xs text-slate-400">Across all sections</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <BookOpen className="h-4 w-4 text-[#1e3a8a]" /> Subjects Assigned
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{subjects.length}</p>
          <p className="mt-1 text-xs text-slate-400">Active courses</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Radio className="h-4 w-4 text-[#1e3a8a]" /> Sessions This Week
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">5</p>
          <p className="mt-1 text-xs text-slate-400">Attendance sessions</p>
        </div>
      </div>
    </div>
  );
}
