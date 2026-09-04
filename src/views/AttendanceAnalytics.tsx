import { useApp } from '@/lib/store';
import { sessionHistory } from '@/lib/mockData';
import { FileBarChart, TrendingUp, TrendingDown, Users, Monitor, KeyRound, Bluetooth, UserCheck } from 'lucide-react';

export function AttendanceAnalytics() {
  const { students } = useApp();

  const avgAttendance = students.length > 0
    ? Math.round(students.reduce((sum, s) => sum + s.attendancePct, 0) / students.length)
    : 0;

  const above75 = students.filter((s) => s.attendancePct >= 75).length;
  const atRisk = students.filter((s) => s.attendancePct >= 65 && s.attendancePct < 75).length;
  const shortage = students.filter((s) => s.attendancePct < 65).length;

  const trendData = sessionHistory.map((h) => ({
    date: h.date.slice(5),
    pct: Math.round((h.present / h.totalStudents) * 100),
  }));

  const totalMethods = sessionHistory.reduce(
    (acc, h) => ({
      qr: acc.qr + h.methods.qr,
      pin: acc.pin + h.methods.pin,
      ble: acc.ble + h.methods.ble,
      manual: acc.manual + h.methods.manual,
    }),
    { qr: 0, pin: 0, ble: 0, manual: 0 }
  );
  const totalCheckins = totalMethods.qr + totalMethods.pin + totalMethods.ble + totalMethods.manual;

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
          <FileBarChart className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Attendance Analytics</h2>
          <p className="text-sm text-slate-500">Department-wide trends, method distribution and at-risk analysis</p>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <TrendingUp className="h-4 w-4 text-emerald-600" /> Avg Attendance
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{avgAttendance}%</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Users className="h-4 w-4 text-emerald-600" /> Above 75%
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{above75}</p>
          <p className="mt-1 text-xs text-slate-400">Good standing</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <TrendingDown className="h-4 w-4 text-amber-600" /> At Risk (65-74%)
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{atRisk}</p>
          <p className="mt-1 text-xs text-slate-400">Needs monitoring</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <TrendingDown className="h-4 w-4 text-rose-600" /> Shortage (&lt;65%)
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{shortage}</p>
          <p className="mt-1 text-xs text-slate-400">Critical</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Session trend bar chart */}
        <div className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-bold text-slate-800">Session-wise Attendance Trend</h3>
          <div className="flex items-end justify-between gap-3" style={{ height: '180px' }}>
            {trendData.map((d, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className={`w-full rounded-t-md transition-all ${
                      d.pct >= 75 ? 'bg-emerald-400' : d.pct >= 65 ? 'bg-amber-400' : 'bg-rose-400'
                    }`}
                    style={{ height: `${d.pct}%` }}
                    title={`${d.pct}%`}
                  />
                </div>
                <span className="text-[10px] font-medium text-slate-500">{d.date}</span>
                <span className="text-[10px] font-bold text-slate-700">{d.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Method distribution */}
        <div className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-bold text-slate-800">Verification Method Distribution</h3>
          <div className="space-y-3">
            {[
              { label: 'Dynamic QR', count: totalMethods.qr, icon: Monitor, color: 'bg-[#1e3a8a]' },
              { label: 'Classroom PIN', count: totalMethods.pin, icon: KeyRound, color: 'bg-blue-500' },
              { label: 'BLE Proximity', count: totalMethods.ble, icon: Bluetooth, color: 'bg-emerald-500' },
              { label: 'In-Person Verified', count: totalMethods.manual, icon: UserCheck, color: 'bg-amber-500' },
            ].map((m) => {
              const Icon = m.icon;
              const pct = totalCheckins > 0 ? Math.round((m.count / totalCheckins) * 100) : 0;
              return (
                <div key={m.label} className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="w-28 text-xs font-medium text-slate-600">{m.label}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                    <div className={`h-full rounded-full ${m.color}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-12 text-right text-xs font-semibold text-slate-700">{m.count} ({pct}%)</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* At-risk students table */}
      <div className="mt-5 rounded-lg border border-slate-300 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h3 className="text-sm font-bold text-slate-800">At-Risk Students (Below 75%)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-5 py-2 font-semibold">Roll No</th>
                <th className="px-5 py-2 font-semibold">Student Name</th>
                <th className="px-5 py-2 font-semibold">Attendance %</th>
                <th className="px-5 py-2 font-semibold">Status</th>
                <th className="px-5 py-2 font-semibold">Spoofed</th>
              </tr>
            </thead>
            <tbody>
              {students.filter((s) => s.attendancePct < 75).map((s) => (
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
                  <td className="px-5 py-3 text-xs font-medium text-rose-600">
                    {s.attendancePct < 65 ? 'Shortage' : 'At Risk'}
                  </td>
                  <td className="px-5 py-3">
                    {s.spoofedContact ? (
                      <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 ring-1 ring-rose-200">YES</span>
                    ) : (
                      <span className="text-xs text-slate-400">No</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
