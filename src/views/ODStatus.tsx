import { useApp } from '@/lib/store';
import { STUDENT_USER_ID } from '@/lib/mockData';
import { ShieldCheck, CheckCircle2, Calendar, FileText, Clock } from 'lucide-react';

export function ODStatus() {
  const { students, exemptions } = useApp();
  const student = students.find((s) => s.id === STUDENT_USER_ID) ?? students[0];
  const studentExemptions = exemptions.filter((e) => e.studentId === student.id);

  const totalODDays = studentExemptions.reduce((sum, e) => {
    const from = new Date(e.fromDate).getTime();
    const to = new Date(e.toDate).getTime();
    return sum + Math.max(1, Math.round((to - from) / 86400000) + 1);
  }, 0);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
          <ShieldCheck className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Official Duty (OD) Status</h2>
          <p className="text-sm text-slate-500">Your approved on-duty exemptions and attendance credits</p>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <ShieldCheck className="h-4 w-4 text-[#1e3a8a]" />
            Active OD Entries
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{studentExemptions.length}</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Calendar className="h-4 w-4 text-[#1e3a8a]" />
            Total OD Days
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{totalODDays}</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            All Approved
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-600">
            {studentExemptions.every((e) => e.status === 'Approved') ? 'Yes' : 'Pending'}
          </p>
        </div>
      </div>

      {studentExemptions.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-slate-200 bg-white py-16">
          <ShieldCheck className="h-12 w-12 text-slate-200" />
          <p className="text-sm font-medium text-slate-500">No active OD credits</p>
          <p className="max-w-sm text-center text-xs text-slate-400">
            Attendance is calculated on lecture presence. Contact the faculty office to apply for retroactive duty exemptions.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {studentExemptions.map((e) => (
            <div key={e.id} className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-xs font-semibold text-[#1e3a8a] ring-1 ring-blue-200">
                      {e.category === 'Other' ? e.customCategory : e.category}
                    </span>
                    <span className="flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <CheckCircle2 className="h-3 w-3" /> {e.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-bold text-slate-800">{e.name}</p>
                  <p className="font-mono text-xs text-slate-400">{e.rollNo}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xs text-slate-500">{e.referenceId}</p>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-3">
                <div>
                  <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <Calendar className="h-3 w-3" /> Date Range
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{e.fromDate} → {e.toDate}</p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <FileText className="h-3 w-3" /> Affected Lectures
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{e.lectures}</p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    <Clock className="h-3 w-3" /> Credit Applied
                  </p>
                  <p className="mt-1 text-xs font-semibold text-emerald-600">+3% attendance credit</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
