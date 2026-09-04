import { useEffect, useState, useMemo } from 'react';
import { useApp } from '@/lib/store';
import { QRCanvas } from '@/components/QRCanvas';
import { useRotatingCredential } from '@/lib/useRotatingCredential';
import { supabase } from '@/lib/supabase';
import {
  Clock,
  Radio,
  KeyRound,
  Search,
  CheckCircle2,
  UserCheck,
  X,
  Lock,
  RotateCcw,
  Monitor,
  Gauge,
  Filter,
  Activity,
  AlertCircle,
} from 'lucide-react';
import type { CheckInMethod } from '@/lib/types';

const ROTATION_OPTIONS = [
  { label: '5 seconds', value: 5000 },
  { label: '10 seconds', value: 10000 },
  { label: '15 seconds', value: 15000 },
  { label: '30 seconds', value: 30000 },
];

const METHOD_FILTERS: ('All' | CheckInMethod)[] = ['All', 'Dynamic QR', 'Classroom PIN', 'BLE Proximity', 'In-Person Verified'];

const COURSE_OPTIONS = [
  'B.Tech Computer Science & Engineering',
  'B.Tech Electronics & Communication',
  'B.Tech Information Technology',
  'B.Tech Mechanical Engineering',
  'M.Tech Computer Science',
];

const SUBJECT_OPTIONS = [
  'Distributed Systems',
  'Operating Systems',
  'Computer Networks',
  'Database Management Systems',
  'Cloud Computing',
  'Professional Ethics',
];

const SECTION_OPTIONS = ['A', 'B', 'C', 'D'];

const SEMESTER_OPTIONS = [
  'Semester 1', 'Semester 2', 'Semester 3', 'Semester 4',
  'Semester 5', 'Semester 6', 'Semester 7', 'Semester 8',
];

export function TeacherConsole() {
  const { session, checkIns, students, addCheckIn, overridePresent, endSession, resetSession, setRotationMs, pushToast, logActivity, activities } = useApp();
  const [search, setSearch] = useState('');
  const [showOverride, setShowOverride] = useState(false);
  const [confirmStudent, setConfirmStudent] = useState<string | null>(null);
  const [remaining, setRemaining] = useState(session.remainingSec);
  const [methodFilter, setMethodFilter] = useState<typeof METHOD_FILTERS[number]>('All');
  const [sortByLatest, setSortByLatest] = useState(true);

  const [selCourse, setSelCourse] = useState('');
  const [selSubject, setSelSubject] = useState('');
  const [selSection, setSelSection] = useState('');
  const [selSemester, setSelSemester] = useState('');
  const [qrGenerated, setQrGenerated] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [generating, setGenerating] = useState(false);

  const cred = useRotatingCredential(session.rotationMs, () => {
    pushToast('QR credentials rotated', 'info');
    logActivity('Credentials rotated');
  });

  useEffect(() => {
    if (!session.active) {
      setRemaining(0);
      return;
    }
    const t = setInterval(() => {
      setRemaining((r) => (r <= 1 ? 0 : r - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [session.active]);

  useEffect(() => {
    if (!session.active) return;
    const interval = setInterval(() => {
      const unchecked = students.filter(
        (s) => !checkIns.some((c) => c.studentId === s.id)
      );
      if (unchecked.length === 0) return;
      const pick = unchecked[Math.floor(Math.random() * unchecked.length)];
      const methods: CheckInMethod[] = ['Dynamic QR', 'Classroom PIN', 'BLE Proximity'];
      const method = methods[Math.floor(Math.random() * methods.length)];
      addCheckIn(pick.id, method);
    }, 3500);
    return () => clearInterval(interval);
  }, [session.active, students, checkIns, addCheckIn]);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const ringPct = remaining / session.durationSec;
  const circumference = 2 * Math.PI * 36;

  const filteredStudents = students.filter(
    (s) =>
      !checkIns.some((c) => c.studentId === s.id) &&
      (s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.rollNo.toLowerCase().includes(search.toLowerCase()))
  );

  const filteredCheckIns = useMemo(() => {
    let result = [...checkIns];
    if (methodFilter !== 'All') {
      result = result.filter((c) => c.method === methodFilter);
    }
    if (sortByLatest) {
      result.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
    }
    return result;
  }, [checkIns, methodFilter, sortByLatest]);

  const attendancePct = students.length > 0
    ? Math.round((checkIns.length / students.length) * 100)
    : 0;

  const credSecs = Math.ceil(cred.remainingMs / 1000);
  const credRingPct = cred.remainingMs / session.rotationMs;
  const credCircumference = 2 * Math.PI * 28;

  const confirmStudentData = confirmStudent ? students.find((s) => s.id === confirmStudent) : null;

  const handleGenerateQR = async () => {
    if (!selCourse || !selSubject || !selSection || !selSemester) {
      pushToast('Please select all four fields before generating QR', 'error');
      return;
    }
    setGenerating(true);
    try {
      const { data, error } = await supabase
        .from('attendance_sessions')
        .insert({
          course: selCourse,
          subject: selSubject,
          section: selSection,
          semester: selSemester,
          teacher_id: 'FAC001',
          is_active: true,
        })
        .select('id')
        .single();

      if (error || !data) {
        pushToast('Failed to create attendance session in database', 'error');
        setGenerating(false);
        return;
      }

      setSessionId(data.id);
      setQrGenerated(true);
      pushToast('QR code generated — attendance session is live', 'success');
      logActivity(`Session started: ${selCourse} / ${selSubject} / Sec ${selSection} / ${selSemester}`);
    } catch {
      pushToast('Failed to create attendance session', 'error');
    }
    setGenerating(false);
  };

  const handleEndSession = async () => {
    if (sessionId) {
      await supabase
        .from('attendance_sessions')
        .update({ is_active: false })
        .eq('id', sessionId);
    }
    endSession();
    setQrGenerated(false);
    setSessionId('');
    pushToast('Attendance session locked', 'warning');
  };

  const handleResetSession = () => {
    resetSession();
    setQrGenerated(false);
    setSessionId('');
    setSelCourse('');
    setSelSubject('');
    setSelSection('');
    setSelSemester('');
    pushToast('New session started', 'info');
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      {/* Session header */}
      <div className="mb-4 rounded-lg border border-slate-300 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex h-18 w-18 items-center justify-center">
              <svg className="absolute inset-0" viewBox="0 0 72 72">
                <circle cx="36" cy="36" r="32" fill="none" stroke="#e2e8f0" strokeWidth="4" />
                <circle
                  cx="36" cy="36" r="32" fill="none"
                  stroke={ringPct > 0.3 ? '#1e3a8a' : '#dc2626'}
                  strokeWidth="4" strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 32}
                  strokeDashoffset={2 * Math.PI * 32 * (1 - ringPct)}
                  transform="rotate(-90 36 36)"
                />
              </svg>
              <div className="text-center">
                <div className="font-mono text-sm font-bold text-slate-800">{mins}:{secs.toString().padStart(2, '0')}</div>
                <div className="text-[8px] text-slate-400">REMAINING</div>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className={`rounded px-2 py-0.5 text-[11px] font-semibold text-white ${session.active ? 'bg-[#1e3a8a]' : 'bg-slate-500'}`}>
                  {session.active ? 'LIVE SESSION' : 'SESSION LOCKED'}
                </span>
                {session.active && (
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Live Sync
                  </span>
                )}
              </div>
              <h2 className="mt-1 text-base font-bold text-slate-800 sm:text-lg">{session.course}</h2>
              <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-500">
                <span><strong className="text-slate-600">Dept:</strong> {session.department}</span>
                <span><strong className="text-slate-600">Sem:</strong> {session.semester}</span>
                <span><strong className="text-slate-600">Sec:</strong> {session.section}</span>
                <span><strong className="text-slate-600">Room:</strong> {session.roomNo}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-slate-400" />
              <label className="text-xs font-medium text-slate-500">Rotation:</label>
              <select
                value={session.rotationMs}
                onChange={(e) => setRotationMs(Number(e.target.value))}
                disabled={!session.active}
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-[#1e3a8a] focus:outline-none disabled:opacity-50"
              >
                {ROTATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            {session.active ? (
              <button
                onClick={handleEndSession}
                className="flex items-center gap-2 rounded-md bg-[#1e3a8a] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1e3a8a]/90"
              >
                <Lock className="h-4 w-4" />
                End & Lock Attendance
              </button>
            ) : (
              <button
                onClick={handleResetSession}
                className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" />
                Start New Session
              </button>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2 text-xs text-slate-500 sm:px-5">
          <span><strong className="text-slate-600">{checkIns.length}</strong> / {students.length} verified</span>
          <span><strong className="text-slate-600">{students.length - checkIns.length}</strong> pending</span>
          <span><strong className="text-slate-600">{attendancePct}%</strong> attendance</span>
        </div>
      </div>

      {/* Split stage */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[45fr_55fr]">
        {/* Left: Projector */}
        <div>
          <div className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Monitor className="h-4 w-4 text-[#1e3a8a]" />
                Projector Display
              </div>
              {session.active && qrGenerated && (
                <span className="flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> QR Active
                </span>
              )}
            </div>

            <div className="flex flex-col items-center gap-4">
              {!qrGenerated ? (
                <div className="w-full">
                  <p className="mb-4 text-center text-xs text-slate-500">
                    Select the class details to generate a session-linked QR code for attendance.
                  </p>
                  <div className="space-y-3">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500">Course / Program</label>
                      <select
                        value={selCourse}
                        onChange={(e) => setSelCourse(e.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#1e3a8a] focus:outline-none"
                      >
                        <option value="">Select course...</option>
                        {COURSE_OPTIONS.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-500">Subject</label>
                      <select
                        value={selSubject}
                        onChange={(e) => setSelSubject(e.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#1e3a8a] focus:outline-none"
                      >
                        <option value="">Select subject...</option>
                        {SUBJECT_OPTIONS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-500">Section</label>
                        <select
                          value={selSection}
                          onChange={(e) => setSelSection(e.target.value)}
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#1e3a8a] focus:outline-none"
                        >
                          <option value="">Select...</option>
                          {SECTION_OPTIONS.map((s) => (
                            <option key={s} value={s}>Section {s}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-500">Semester</label>
                        <select
                          value={selSemester}
                          onChange={(e) => setSelSemester(e.target.value)}
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#1e3a8a] focus:outline-none"
                        >
                          <option value="">Select...</option>
                          {SEMESTER_OPTIONS.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <button
                      onClick={handleGenerateQR}
                      disabled={!selCourse || !selSubject || !selSection || !selSemester || generating}
                      className="flex w-full items-center justify-center gap-2 rounded-md bg-[#1e3a8a] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e3a8a]/90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {generating ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Monitor className="h-4 w-4" />
                          Generate QR
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative">
                    <QRCanvas value={sessionId} />
                    <svg className="absolute -right-2 -top-2 h-14 w-14" viewBox="0 0 64 64">
                      <circle cx="32" cy="32" r="28" fill="none" stroke="#e2e8f0" strokeWidth="4" />
                      <circle
                        cx="32" cy="32" r="28" fill="none" stroke="#1e3a8a" strokeWidth="4" strokeLinecap="round"
                        strokeDasharray={credCircumference}
                        strokeDashoffset={credCircumference * (1 - credRingPct)}
                        transform="rotate(-90 32 32)"
                      />
                      <text x="32" y="37" textAnchor="middle" className="fill-[#1e3a8a] font-mono text-sm font-bold">
                        {credSecs}s
                      </text>
                    </svg>
                  </div>
                  <div className="rounded border border-slate-300 bg-slate-50 px-3 py-1.5">
                    <span className="font-mono text-xs text-slate-500">Session ID: </span>
                    <span className="font-mono text-xs font-semibold text-[#1e3a8a]">{sessionId.slice(0, 8)}...</span>
                  </div>

                  <div className="w-full border-t border-slate-100 pt-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                        <KeyRound className="h-3.5 w-3.5" /> Classroom Micro-PIN
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">Expires in {credSecs}s</span>
                    </div>
                    <div className="flex justify-center gap-2">
                      {cred.pin.split('').map((d, i) => (
                        <div
                          key={i}
                          className="flex h-14 w-12 items-center justify-center rounded-md border-2 border-[#1e3a8a] bg-blue-50 font-mono text-2xl font-bold text-[#1e3a8a]"
                        >
                          {d}
                        </div>
                      ))}
                    </div>
                    <p className="mt-2 text-center text-[11px] text-slate-400">
                      Rotates every {session.rotationMs / 1000}s — synchronized with QR
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Telemetry */}
        <div>
          <div className="rounded-lg border border-slate-300 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Radio className="h-4 w-4 text-[#1e3a8a]" />
                Live Roll Telemetry
                <span className="ml-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                  {checkIns.length} VERIFIED
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-slate-400" />
                <select
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value as typeof METHOD_FILTERS[number])}
                  className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-600 focus:outline-none"
                >
                  {METHOD_FILTERS.map((m) => (
                    <option key={m} value={m}>{m === 'All' ? 'All Methods' : m}</option>
                  ))}
                </select>
                <button
                  onClick={() => setSortByLatest((s) => !s)}
                  className={`rounded border border-slate-300 px-2 py-1 text-xs font-medium transition-colors ${
                    sortByLatest ? 'bg-blue-50 text-[#1e3a8a] border-blue-200' : 'bg-white text-slate-600'
                  }`}
                >
                  Latest
                </button>
                <button
                  onClick={() => setShowOverride(true)}
                  className="flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Override
                </button>
              </div>
            </div>
            <div className="max-h-[380px] overflow-y-auto">
              {filteredCheckIns.length === 0 ? (
                <div className="flex h-32 items-center justify-center text-sm text-slate-400">
                  {session.active ? 'Waiting for student check-ins...' : 'No check-ins recorded.'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-slate-50">
                      <tr className="border-b border-slate-200 text-left text-[11px] uppercase tracking-wider text-slate-500">
                        <th className="px-4 py-2 font-semibold">Roll No</th>
                        <th className="px-4 py-2 font-semibold">Student Name</th>
                        <th className="px-4 py-2 font-semibold">Method</th>
                        <th className="px-4 py-2 font-semibold">Time</th>
                        <th className="px-4 py-2 font-semibold">Exec</th>
                        <th className="px-4 py-2 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCheckIns.map((c, i) => (
                        <tr
                          key={`${c.studentId}-${i}`}
                          className="border-b border-slate-100 transition-colors hover:bg-slate-50"
                        >
                          <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{c.rollNo}</td>
                          <td className="px-4 py-2.5 font-medium text-slate-700">{c.name}</td>
                          <td className="px-4 py-2.5">
                            <span className="flex items-center gap-1.5 text-xs text-slate-600">
                              {c.method === 'Dynamic QR' && <Monitor className="h-3 w-3 text-[#1e3a8a]" />}
                              {c.method === 'BLE Proximity' && <Radio className="h-3 w-3 text-[#1e3a8a]" />}
                              {c.method === 'Classroom PIN' && <KeyRound className="h-3 w-3 text-[#1e3a8a]" />}
                              {c.method === 'In-Person Verified' && <UserCheck className="h-3 w-3 text-[#1e3a8a]" />}
                              {c.method}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{c.timestamp}</td>
                          <td className="px-4 py-2.5 font-mono text-xs text-slate-500">{c.execTime}</td>
                          <td className="px-4 py-2.5">
                            <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Activity log */}
          <div className="mt-4 rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Activity className="h-4 w-4 text-[#1e3a8a]" />
              Activity Log
            </div>
            <div className="max-h-32 space-y-1 overflow-y-auto">
              {activities.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">No activity recorded yet.</p>
              ) : (
                activities.slice(0, 8).map((a) => (
                  <div key={a.id} className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono text-slate-400">{a.timestamp}</span>
                    <span>{a.message}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Override search drawer */}
      {showOverride && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center">
          <div className="w-full max-w-lg rounded-t-lg border border-slate-300 bg-white p-6 shadow-xl sm:rounded-lg">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">On-Spot Hardware-Exempt Override</h3>
              <button onClick={() => setShowOverride(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or roll number..."
                className="w-full rounded-md border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>
            <div className="max-h-64 space-y-1.5 overflow-y-auto">
              {filteredStudents.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">All students verified or no matches.</p>
              ) : (
                filteredStudents.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-slate-700">{s.name}</p>
                      <p className="font-mono text-xs text-slate-400">{s.rollNo}</p>
                    </div>
                    <button
                      onClick={() => {
                        setConfirmStudent(s.id);
                        setShowOverride(false);
                      }}
                      className="flex items-center gap-1.5 rounded-md bg-[#1e3a8a] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1e3a8a]/90"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Mark Present
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Override confirmation modal */}
      {confirmStudentData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-300 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-500" />
              <h3 className="text-sm font-bold text-slate-800">Confirm Manual Override</h3>
            </div>
            <p className="mb-4 text-sm text-slate-600">
              Mark this student present without device verification?
            </p>
            <div className="mb-4 rounded-md border border-slate-200 bg-slate-50 p-3">
              <p className="text-sm font-semibold text-slate-700">{confirmStudentData.name}</p>
              <p className="font-mono text-xs text-slate-400">Roll No: {confirmStudentData.rollNo}</p>
              <p className="mt-1 text-xs text-slate-500">Reason: No device / hardware issue</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmStudent(null)}
                className="flex-1 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  overridePresent(confirmStudentData.id);
                  pushToast(`${confirmStudentData.name} marked present`);
                  setConfirmStudent(null);
                }}
                className="flex-1 rounded-md bg-[#1e3a8a] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e3a8a]/90"
              >
                Confirm Override
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
