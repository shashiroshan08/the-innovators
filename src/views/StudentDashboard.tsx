import { useAuth } from '@/lib/auth';
import { useApp } from '@/lib/store';
import { studentCourses } from '@/lib/mockData';
import {
  User,
  Hash,
  BookOpen,
  Building2,
  Calendar,
  GraduationCap,
  TrendingUp,
  ClipboardCheck,
  AlertCircle,
  ScanLine,
  ShieldCheck,
  StickyNote,
  Users,
} from 'lucide-react';

export function StudentDashboard() {
  const { profile } = useAuth();
  const { setPage } = useApp();

  if (!profile) return null;

  const totalConducted = studentCourses.reduce((sum, c) => sum + c.conducted, 0);
  const totalAttended = studentCourses.reduce((sum, c) => sum + c.attended, 0);
  const overallPct = Math.round((totalAttended / totalConducted) * 100);
  const below75 = studentCourses.filter((c) => (c.attended / c.conducted) * 100 < 75).length;

  const initials = profile.full_name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const quickActions = [
    { label: 'Mark Attendance', icon: ScanLine, page: 'student-attendance' as const, desc: 'Scan QR or enter PIN' },
    { label: 'OD Status', icon: ShieldCheck, page: 'od-status' as const, desc: 'View duty exemptions' },
    { label: 'Academic Records', icon: BookOpen, page: 'academic-records' as const, desc: 'Grades and SGPA' },
    { label: 'Class Notes', icon: StickyNote, page: 'student-notes' as const, desc: 'Subject-wise notes' },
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
              <Hash className="h-3 w-3" /> {profile.enrollment_number}
            </span>
            <span className="flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              <BookOpen className="h-3 w-3" /> {profile.course_program}
            </span>
            <span className="flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              <Calendar className="h-3 w-3" /> {profile.semester}
            </span>
            <span className="flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              <Building2 className="h-3 w-3" /> {profile.department}
            </span>
            <span className="flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              <User className="h-3 w-3" /> Section {profile.section}
            </span>
            <span className="flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
              <GraduationCap className="h-3 w-3" /> Batch {profile.batch}
            </span>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <TrendingUp className="h-4 w-4 text-[#1e3a8a]" /> Overall Attendance
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{overallPct}%</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div className={`h-full rounded-full ${overallPct >= 75 ? 'bg-emerald-500' : overallPct >= 65 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${overallPct}%` }} />
          </div>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <ClipboardCheck className="h-4 w-4 text-[#1e3a8a]" /> Classes Attended
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{totalAttended} / {totalConducted}</p>
          <p className="mt-1 text-xs text-slate-400">{totalConducted - totalAttended} classes missed</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <AlertCircle className="h-4 w-4 text-[#1e3a8a]" /> Subjects Below 75%
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{below75}</p>
          <p className="mt-1 text-xs text-slate-400">Require attention</p>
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

      {/* Subject-wise table */}
      <div className="rounded-lg border border-slate-300 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h3 className="text-sm font-bold text-slate-800">Subject-wise Attendance</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-5 py-2 font-semibold">Subject</th>
                <th className="px-5 py-2 font-semibold">Conducted</th>
                <th className="px-5 py-2 font-semibold">Attended</th>
                <th className="px-5 py-2 font-semibold">Att %</th>
                <th className="px-5 py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {studentCourses.map((c) => {
                const pct = Math.round((c.attended / c.conducted) * 100);
                return (
                  <tr key={c.code} className="border-b border-slate-100">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-700">{c.name}</p>
                      <p className="font-mono text-[11px] text-slate-400">{c.code}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{c.conducted}</td>
                    <td className="px-5 py-3 text-slate-600">{c.attended}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded px-2 py-1 text-xs font-bold ${
                        pct >= 75 ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : pct >= 65 ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                        : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                      }`}>{pct}%</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-medium ${pct >= 75 ? 'text-emerald-600' : pct >= 65 ? 'text-amber-600' : 'text-rose-600'}`}>
                        {pct >= 75 ? 'Good Standing' : pct >= 65 ? 'At Risk' : 'Shortage'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
