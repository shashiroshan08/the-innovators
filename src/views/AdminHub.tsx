import { useState } from 'react';
import { useApp } from '@/lib/store';
import { AudioPlayer } from '@/components/AudioPlayer';
import {
  Bot,
  PhoneCall,
  MessageSquare,
  AlertTriangle,
  Lock,
  X,
  Play,
  TrendingUp,
  BookOpen,
  ShieldAlert,
  Send,
  PhoneForwarded,
} from 'lucide-react';

export function AdminHub() {
  const { students, calls, exemptions, session, advanceCallAttempt } = useApp();
  const [activeCall, setActiveCall] = useState<string | null>(null);

  const attendanceRate = students.length > 0
    ? Math.round(students.reduce((sum, s) => sum + s.attendancePct, 0) / students.length)
    : 0;
  const proxiesBlocked = students.filter((s) => s.spoofedContact).length;
  const activeClasses = session.active ? 1 : 0;
  const dispatchedAlerts = calls.length;

  const activeCallData = calls.find((c) => c.id === activeCall);

  const statusBadge = (status: string) => {
    if (status.includes('Connected')) return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    if (status.includes('Ringing')) return 'bg-blue-50 text-blue-700 ring-blue-200';
    if (status.includes('SMS')) return 'bg-violet-50 text-violet-700 ring-violet-200';
    if (status.includes('Locked')) return 'bg-rose-50 text-rose-700 ring-rose-200';
    return 'bg-amber-50 text-amber-700 ring-amber-200';
  };

  const metrics = [
    { label: 'Campus Attendance Rate', value: `${attendanceRate}%`, icon: TrendingUp, color: 'text-emerald-600' },
    { label: 'Total Active Lectures', value: activeClasses, icon: BookOpen, color: 'text-blue-600' },
    { label: "Today's Blocked Proxies", value: proxiesBlocked, icon: ShieldAlert, color: 'text-rose-600' },
    { label: 'Dispatched Absent Alerts', value: dispatchedAlerts, icon: Send, color: 'text-amber-600' },
  ];

  return (
    <div className="mx-auto max-w-[1400px] px-6 py-6">
      {/* Header */}
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
          <Bot className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">AI Guardian Escalation Hub</h2>
          <p className="text-sm text-slate-500">Automated voice calling & SMS dispatch for absent students</p>
        </div>
      </div>

      {/* Metrics */}
      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Icon className={`h-4 w-4 ${m.color}`} />
                {m.label}
              </div>
              <p className="mt-2 text-2xl font-bold text-slate-800">{m.value}</p>
            </div>
          );
        })}
      </div>

      {/* Spoofed contacts alert */}
      {proxiesBlocked > 0 && (
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-rose-300 bg-rose-50 p-4">
          <AlertTriangle className="h-5 w-5 text-rose-600" />
          <div>
            <p className="text-sm font-bold text-slate-800">{proxiesBlocked} Duplicate / Spoofed Contact Number(s) Detected</p>
            <p className="text-xs text-slate-500">Student phone matches guardian phone — AI calls flagged for manual verification.</p>
          </div>
        </div>
      )}

      {/* Call telemetry table */}
      <div className="rounded-lg border border-slate-300 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <PhoneCall className="h-4 w-4 text-[#1e3a8a]" />
            AI Call Dispatch Telemetry
            <span className="ml-1 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
              {calls.length} DISPATCHED
            </span>
          </div>
          {session.active && (
            <span className="text-xs text-slate-500">End & lock a session to dispatch AI alerts</span>
          )}
        </div>

        {calls.length === 0 ? (
          <div className="flex h-40 items-center justify-center text-sm text-slate-400">
            <div className="text-center">
              <Bot className="mx-auto mb-2 h-8 w-8 text-slate-300" />
              No AI calls dispatched. End & lock a live session to trigger guardian escalation.
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-2 font-semibold">Student Name</th>
                  <th className="px-4 py-2 font-semibold">Roll No</th>
                  <th className="px-4 py-2 font-semibold">Guardian Number</th>
                  <th className="px-4 py-2 font-semibold">Subject & Date</th>
                  <th className="px-4 py-2 font-semibold">AI Status</th>
                  <th className="px-4 py-2 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {calls.map((c) => {
                  const student = students.find((s) => s.id === c.studentId);
                  const spoofed = student?.spoofedContact;
                  return (
                    <tr key={c.id} className="border-b border-slate-100 transition-colors hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-700">{c.studentName}</span>
                          {spoofed && (
                            <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[9px] font-bold text-rose-600 ring-1 ring-rose-200">
                              SPOOFED
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{c.rollNo}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">{c.guardianContact}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {c.subject}<br />
                        <span className="text-slate-400">{c.date}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded px-2 py-1 text-[11px] font-semibold ring-1 ${statusBadge(c.status)}`}>
                          {c.status}
                        </span>
                        {c.attempts > 0 && c.attempts < 5 && (
                          <div className="mt-1 flex gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <div
                                key={i}
                                className={`h-1 w-4 rounded-full ${i < c.attempts ? 'bg-amber-500' : 'bg-slate-200'}`}
                              />
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => setActiveCall(c.id)}
                            className="flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-50"
                          >
                            <Play className="h-3 w-3" /> Transcript
                          </button>
                          {!c.status.includes('Locked') && c.attempts < 5 && (
                            <button
                              onClick={() => advanceCallAttempt(c.id)}
                              className="flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-amber-600 transition-colors hover:bg-slate-50"
                            >
                              <PhoneForwarded className="h-3 w-3" /> Retry
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Escalation rule info */}
      <div className="mt-4 flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <div>
          <p className="text-xs font-bold text-slate-700">5-Attempt Lock Rule</p>
          <p className="mt-1 text-xs text-slate-500">
            If 5 consecutive calls go unanswered, the student's status is marked as "Locked" and they must submit an updated, verified guardian phone number to restore portal access.
          </p>
        </div>
      </div>

      {/* Audio player modal */}
      {activeCallData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-lg rounded-lg border border-slate-300 bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
                  <Bot className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">AI Voice Call — {activeCallData.studentName}</h3>
                  <p className="text-xs text-slate-500">{activeCallData.rollNo} · {activeCallData.date}</p>
                </div>
              </div>
              <button onClick={() => setActiveCall(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>
            <AudioPlayer transcript={activeCallData.transcript} studentName={activeCallData.studentName} />
            <div className="mt-4 flex items-center gap-4 border-t border-slate-200 pt-4 text-xs text-slate-500">
              <span className="flex items-center gap-1"><PhoneCall className="h-3 w-3" /> Attempt {activeCallData.attempts}/5</span>
              <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" /> SMS/WhatsApp Sent</span>
              <span className="flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> Guardian: {activeCallData.guardianContact}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
