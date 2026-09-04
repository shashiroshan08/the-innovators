import { useApp } from '@/lib/store';
import { studentCourses } from '@/lib/mockData';
import { FileBarChart, TrendingUp, AlertCircle } from 'lucide-react';

export function AttendanceReports() {
  const { students, checkIns } = useApp();

  const presentIds = new Set(checkIns.map((c) => c.studentId));

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
          <FileBarChart className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Attendance Reports</h2>
          <p className="text-sm text-slate-500">Subject-wise and student-wise attendance analytics</p>
        </div>
      </div>

      {/* Subject-wise summary */}
      <div className="mb-5 rounded-lg border border-slate-300 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h3 className="text-sm font-bold text-slate-800">Subject-wise Summary</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-5 py-2 font-semibold">Subject</th>
                <th className="px-5 py-2 font-semibold">Classes Conducted</th>
                <th className="px-5 py-2 font-semibold">Avg Attendance</th>
                <th className="px-5 py-2 font-semibold">At-Risk Students</th>
                <th className="px-5 py-2 font-semibold">Trend</th>
              </tr>
            </thead>
            <tbody>
              {studentCourses.map((c) => {
                const avgPct = Math.round((c.attended / c.conducted) * 100);
                const atRisk = students.filter((s) => s.attendancePct < 75).length;
                return (
                  <tr key={c.code} className="border-b border-slate-100">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-700">{c.name}</p>
                      <p className="font-mono text-[11px] text-slate-400">{c.code}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{c.conducted}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded px-2 py-1 text-xs font-bold ${
                        avgPct >= 75 ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : avgPct >= 65 ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                        : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                      }`}>{avgPct}%</span>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{atRisk}</td>
                    <td className="px-5 py-3">
                      <TrendingUp className="h-4 w-4 text-emerald-500" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student-wise report */}
      <div className="rounded-lg border border-slate-300 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h3 className="text-sm font-bold text-slate-800">Student-wise Report</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-5 py-2 font-semibold">Roll No</th>
                <th className="px-5 py-2 font-semibold">Student Name</th>
                <th className="px-5 py-2 font-semibold">Attendance %</th>
                <th className="px-5 py-2 font-semibold">Today</th>
                <th className="px-5 py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => {
                const present = presentIds.has(s.id);
                return (
                  <tr key={s.id} className="border-b border-slate-100">
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">{s.rollNo}</td>
                    <td className="px-5 py-3 font-medium text-slate-700">{s.name}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded px-2 py-1 text-xs font-bold ${
                        s.attendancePct >= 75 ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                        : s.attendancePct >= 65 ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                        : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200'
                      }`}>{s.attendancePct}%</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-medium ${present ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {present ? 'Present' : 'Absent'}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      {s.attendancePct < 75 ? (
                        <span className="flex items-center gap-1 text-xs text-rose-600">
                          <AlertCircle className="h-3 w-3" /> At Risk
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-600">Good Standing</span>
                      )}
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
