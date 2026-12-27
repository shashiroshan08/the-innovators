import { useMemo, useState } from 'react';
import { useApp } from '@/lib/store';
import { studentCourses, sessionHistory, FACULTY_INFO } from '@/lib/mockData';
import { StudentHistoryDrawer } from '@/components/StudentHistoryDrawer';
import type { Student } from '@/lib/types';
import { FileBarChart, TrendingUp, AlertCircle, Download, ChevronRight } from 'lucide-react';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function csvEscape(value: string | number): string {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function AttendanceReports() {
  const { students, checkIns, exemptions, pushToast } = useApp();

  const availableMonths = useMemo(() => {
    const months = new Set(sessionHistory.map((h) => h.date.slice(0, 7)));
    return Array.from(months).sort().reverse();
  }, []);

  const [selectedMonth, setSelectedMonth] = useState(availableMonths[0] ?? '');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const monthSessions = useMemo(
    () => sessionHistory.filter((h) => h.date.slice(0, 7) === selectedMonth),
    [selectedMonth]
  );

  const monthLabel = selectedMonth
    ? `${MONTH_NAMES[Number(selectedMonth.slice(5, 7)) - 1]} ${selectedMonth.slice(0, 4)}`
    : 'No data';

  const monthSessionsCount = monthSessions.length;
  const monthAvgPct =
    monthSessionsCount > 0
      ? Math.round(
          (monthSessions.reduce((sum, h) => sum + (h.present / h.totalStudents) * 100, 0) /
            monthSessionsCount)
        )
      : 0;

  const downloadMonthlyCsv = () => {
    if (monthSessionsCount === 0) {
      pushToast('No sessions recorded for the selected month', 'warning');
      return;
    }

    const lines: string[] = [];
    lines.push(['Monthly Attendance Report', monthLabel].map(csvEscape).join(','));
    lines.push(['Course', 'CS402 - Distributed Systems'].map(csvEscape).join(','));
    lines.push(['Faculty', `${FACULTY_INFO.name} (${FACULTY_INFO.id})`].map(csvEscape).join(','));
    lines.push(['Generated On', new Date().toISOString().slice(0, 10)].map(csvEscape).join(','));
    lines.push('');

    lines.push('Session Summary');
    lines.push(
      ['Date', 'Time', 'Room', 'Total Students', 'Present', 'Absent', 'Attendance %'].map(csvEscape).join(',')
    );
    for (const h of monthSessions) {
      lines.push(
        [h.date, h.time, `Room ${h.room}`, h.totalStudents, h.present, h.absent, `${Math.round((h.present / h.totalStudents) * 100)}%`]
          .map(csvEscape)
          .join(',')
      );
    }
    lines.push(
      ['Total', '', '', '', '', '', `${monthAvgPct}%`].map(csvEscape).join(',')
    );
    lines.push('');

    lines.push('Student Summary');
    lines.push(
      ['Roll No', 'Student Name', 'Overall Attendance %', 'Status'].map(csvEscape).join(',')
    );
    for (const s of students) {
      lines.push(
        [s.rollNo, s.name, `${s.attendancePct}%`, s.attendancePct < 75 ? 'At Risk' : 'Good Standing']
          .map(csvEscape)
          .join(',')
      );
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-report-${selectedMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast(`Monthly report for ${monthLabel} downloaded`, 'success');
  };

  const presentIds = new Set(checkIns.map((c) => c.studentId));

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
            <FileBarChart className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">Attendance Reports</h2>
            <p className="text-sm text-slate-500">Subject-wise and student-wise attendance analytics</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="h-9 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm focus:border-[#1e3a8a] focus:outline-none focus:ring-1 focus:ring-[#1e3a8a]"
          >
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {MONTH_NAMES[Number(m.slice(5, 7)) - 1]} {m.slice(0, 4)}
              </option>
            ))}
          </select>
          <button
            onClick={downloadMonthlyCsv}
            disabled={monthSessionsCount === 0}
            className="flex h-9 items-center gap-2 rounded-md bg-[#1e3a8a] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1c3477] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Download CSV
          </button>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-300 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs text-slate-400">Report Month</p>
          <p className="text-sm font-bold text-slate-800">{monthLabel}</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs text-slate-400">Sessions Held</p>
          <p className="text-sm font-bold text-slate-800">{monthSessionsCount}</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs text-slate-400">Average Attendance</p>
          <p className={`text-sm font-bold ${monthAvgPct >= 75 ? 'text-emerald-600' : monthAvgPct >= 65 ? 'text-amber-600' : 'text-rose-600'}`}>
            {monthAvgPct}%
          </p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white px-4 py-3 shadow-sm">
          <p className="text-xs text-slate-400">Students Tracked</p>
          <p className="text-sm font-bold text-slate-800">{students.length}</p>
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
                  <tr
                    key={s.id}
                    onClick={() => setSelectedStudent(s)}
                    className="cursor-pointer border-b border-slate-100 transition hover:bg-blue-50/50"
                    title="View attendance history"
                  >
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">{s.rollNo}</td>
                    <td className="px-5 py-3 font-medium text-slate-700">
                      <span className="flex items-center gap-1">
                        {s.name}
                        <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
                      </span>
                    </td>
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

      {selectedStudent && (
        <StudentHistoryDrawer
          student={selectedStudent}
          monthSessions={monthSessions}
          monthLabel={monthLabel}
          exemptions={exemptions}
          course="CS402 - Distributed Systems"
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  );
}
