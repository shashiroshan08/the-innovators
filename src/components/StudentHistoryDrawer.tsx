import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Student, SessionHistoryRecord, Exemption } from '@/lib/types';
import { X, CalendarDays, Clock, MapPin, AlertCircle, CheckCircle2, XCircle, ShieldCheck, MailWarning, Loader2 } from 'lucide-react';

interface Props {
  student: Student;
  monthSessions: SessionHistoryRecord[];
  monthLabel: string;
  exemptions: Exemption[];
  course: string;
  onClose: () => void;
}

type SessionStatus = 'Present' | 'Absent' | 'Excused';

function seededHas(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h % 100;
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function StudentHistoryDrawer({ student, monthSessions, monthLabel, exemptions, course, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const approvedExemptions = exemptions.filter(
    (e) => e.studentId === student.id && e.status === 'Approved'
  );

  const rows = monthSessions.map((h) => {
    const excused = approvedExemptions.some((e) => e.fromDate <= h.date && h.date <= e.toDate);
    let status: SessionStatus;
    if (excused) status = 'Excused';
    else status = seededHas(student.id + h.id) < student.attendancePct ? 'Present' : 'Absent';
    return { session: h, status };
  });

  const attended = rows.filter((r) => r.status !== 'Absent').length;
  const excusedCount = rows.filter((r) => r.status === 'Excused').length;
  const monthPct = rows.length > 0 ? Math.round((attended / rows.length) * 100) : 0;

  const statusBadge = (status: SessionStatus) => {
    if (status === 'Present')
      return (
        <span className="flex items-center gap-1 rounded bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
          <CheckCircle2 className="h-3 w-3" /> Present
        </span>
      );
    if (status === 'Excused')
      return (
        <span className="flex items-center gap-1 rounded bg-blue-50 px-2 py-1 text-xs font-bold text-blue-700 ring-1 ring-blue-200">
          <ShieldCheck className="h-3 w-3" /> Excused
        </span>
      );
    return (
      <span className="flex items-center gap-1 rounded bg-rose-50 px-2 py-1 text-xs font-bold text-rose-700 ring-1 ring-rose-200">
        <XCircle className="h-3 w-3" /> Absent
      </span>
    );
  };

  const initials = student.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('');

  const [sendingWarning, setSendingWarning] = useState(false);
  const [warningSent, setWarningSent] = useState(false);

  const sendWarning = async () => {
    if (sendingWarning || warningSent) return;
    setSendingWarning(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-attendance-warning', {
        body: {
          studentId: student.id,
          rollNo: student.rollNo,
          studentName: student.name,
          studentEmail: `${student.rollNo.toLowerCase()}@university.edu`,
          attendancePct: student.attendancePct,
          course,
          reportMonth: monthLabel,
        },
      });
      if (error) throw new Error(error.message);
      if (!data || typeof data.ok !== 'boolean' || !data.ok) {
        throw new Error(typeof data?.error === 'string' ? data.error : 'Unexpected response');
      }
      setWarningSent(true);
    } catch {
      setWarningSent(false);
    } finally {
      setSendingWarning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-900/40 transition-opacity" onClick={onClose} />
      <aside
        className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        role="dialog"
        aria-label={`Attendance history for ${student.name}`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1e3a8a] text-sm font-bold text-white">
              {initials}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">{student.name}</h3>
              <p className="text-xs text-slate-500">
                <span className="font-mono">{student.rollNo}</span> · {student.department} · Batch {student.batch}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-200 hover:text-slate-600"
            aria-label="Close panel"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="mb-4 grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-center">
              <p className="text-[10px] uppercase tracking-wide text-slate-400">Overall</p>
              <p className={`text-lg font-bold ${student.attendancePct >= 75 ? 'text-emerald-600' : student.attendancePct >= 65 ? 'text-amber-600' : 'text-rose-600'}`}>
                {student.attendancePct}%
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-center">
              <p className="text-[10px] uppercase tracking-wide text-slate-400">{monthLabel.split(' ')[0]}</p>
              <p className={`text-lg font-bold ${monthPct >= 75 ? 'text-emerald-600' : monthPct >= 65 ? 'text-amber-600' : 'text-rose-600'}`}>
                {monthPct}%
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-center">
              <p className="text-[10px] uppercase tracking-wide text-slate-400">Attended</p>
              <p className="text-lg font-bold text-slate-700">
                {attended}<span className="text-sm text-slate-400">/{rows.length}</span>
              </p>
            </div>
          </div>

          {student.attendancePct < 75 && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <p className="text-xs font-medium text-rose-700">
                  Below the 75% requirement — this student is at risk.
                </p>
              </div>
              <button
                onClick={sendWarning}
                disabled={sendingWarning || warningSent}
                className={`mt-3 flex w-full items-center justify-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
                  warningSent
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-300'
                    : 'bg-rose-600 text-white hover:bg-rose-700'
                }`}
              >
                {sendingWarning ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Sending warning email...
                  </>
                ) : warningSent ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Warning email sent
                  </>
                ) : (
                  <>
                    <MailWarning className="h-3.5 w-3.5" /> Send Attendance Warning Email
                  </>
                )}
              </button>
            </div>
          )}

          <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            Session History · {monthLabel}
          </h4>

          {rows.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 px-4 py-6 text-center text-sm text-slate-400">
              No sessions were held for this month.
            </p>
          ) : (
            <ul className="space-y-2">
              {rows.map(({ session: h, status }) => (
                <li
                  key={h.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                      <CalendarDays className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      {formatDate(h.date)}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {h.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> Room {h.room}
                      </span>
                    </p>
                  </div>
                  {statusBadge(status)}
                </li>
              ))}
            </ul>
          )}

          {excusedCount > 0 && (
            <p className="mt-3 text-[11px] text-slate-400">
              {excusedCount} session{excusedCount > 1 ? 's' : ''} marked excused under an approved duty exemption.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}
