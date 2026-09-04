import { useEffect, useRef, useState } from 'react';
import { useApp } from '@/lib/store';
import { QRScanner } from '@/components/QRScanner';
import { useRotatingCredential } from '@/lib/useRotatingCredential';
import { supabase } from '@/lib/supabase';
import { studentCourses, STUDENT_USER_ID, classNotes } from '@/lib/mockData';
import {
  ScanLine,
  KeyRound,
  Bluetooth,
  Fingerprint,
  CheckCircle2,
  Shield,
  AlertTriangle,
  PhoneCall,
  X,
  Signal,
  Zap,
  Clock,
  Loader2,
  ClipboardCheck,
  TrendingUp,
  AlertCircle,
  StickyNote,
  BookOpen,
  XCircle,
  MapPin,
  Link2,
  ShieldCheck,
} from 'lucide-react';

type Tab = 'qr' | 'pin';

interface PipelineStep {
  label: string;
  sublabel?: string;
  done: boolean;
}

function statusStyle(pct: number): string {
  if (pct >= 75) return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200';
  if (pct >= 65) return 'bg-amber-50 text-amber-700 ring-1 ring-amber-200';
  return 'bg-rose-50 text-rose-700 ring-1 ring-rose-200';
}

function statusLabel(pct: number): string {
  if (pct >= 75) return 'Good Standing';
  if (pct >= 65) return 'At Risk';
  return 'Shortage';
}

export function StudentPortal() {
  const { students, exemptions, addCheckIn, updateGuardianPhone, session, pushToast, checkIns } = useApp();
  const student = students.find((s) => s.id === STUDENT_USER_ID) ?? students[0];
  const [tab, setTab] = useState<Tab>('qr');
  const [showBiometric, setShowBiometric] = useState(false);
  const [biometricDone, setBiometricDone] = useState(false);
  const [authenticating, setAuthenticating] = useState(false);
  const [pinDigits, setPinDigits] = useState(['', '', '', '']);
  const [bleRssi, setBleRssi] = useState(-68);
  const [bleInRange, setBleInRange] = useState(true);
  const [showGuardianModal, setShowGuardianModal] = useState(false);
  const [newPhone, setNewPhone] = useState('');
  const [pipelineTime, setPipelineTime] = useState(0);
  const [pipelineSteps, setPipelineSteps] = useState<PipelineStep[]>([]);
  const [bleRejection, setBleRejection] = useState(false);
  const [selectedNoteSubject, setSelectedNoteSubject] = useState<string>('all');
  const [scannerActive, setScannerActive] = useState(false);
  const [qrScanned, setQrScanned] = useState(false);
  const pinRefs = useRef<(HTMLInputElement | null)[]>([]);
  const pipelineStart = useRef(0);

  const cred = useRotatingCredential(session.rotationMs);

  const studentExemptions = exemptions.filter((e) => e.studentId === student.id);
  const spoofed = student.spoofedContact;
  const guardianFailed = student.portalLocked;
  const alreadyCheckedIn = checkIns.some((c) => c.studentId === student.id);

  useEffect(() => {
    const t = setInterval(() => {
      const newRssi = -70 + Math.floor(Math.random() * 10);
      setBleRssi(newRssi);
      setBleInRange(newRssi > -75);
    }, 2000);
    return () => clearInterval(t);
  }, []);

  const handlePinChange = (i: number, val: string) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...pinDigits];
    next[i] = val;
    setPinDigits(next);
    if (val && i < 3) pinRefs.current[i + 1]?.focus();
  };

  const handlePinPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pasted.length > 0) {
      const next = ['', '', '', ''];
      for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
      setPinDigits(next);
      if (pasted.length === 4) pinRefs.current[3]?.focus();
    }
  };

  const pinComplete = pinDigits.every((d) => d !== '');

  const startPipeline = () => {
    if (!bleInRange) {
      setBleRejection(true);
      pushToast('Attendance rejected: device not in classroom BLE range', 'error');
      setTimeout(() => setBleRejection(false), 4000);
      return;
    }
    pipelineStart.current = performance.now();
    setPipelineSteps([
      { label: tab === 'qr' ? 'Dynamic QR Verified' : 'Classroom PIN Verified', sublabel: tab === 'qr' ? 'Rotating credential matched' : '4-digit code accepted', done: false },
      { label: 'BLE Proximity Checked', sublabel: `Device in classroom zone (${bleRssi} dBm)`, done: false },
      { label: 'Identity Confirmed', sublabel: 'Biometric / WebAuthn', done: false },
      { label: 'Attendance Synced', done: false },
    ]);
    setShowBiometric(true);
  };

  const runPipeline = () => {
    setAuthenticating(true);
    const steps = [...pipelineSteps];

    const step1 = setTimeout(() => {
      steps[0].done = true;
      setPipelineSteps([...steps]);
    }, 500);

    const step2 = setTimeout(() => {
      steps[1].done = true;
      setPipelineSteps([...steps]);
    }, 1200);

    const step3 = setTimeout(() => {
      steps[2].done = true;
      setPipelineSteps([...steps]);
    }, 2000);

    const step4 = setTimeout(() => {
      steps[3].done = true;
      setPipelineSteps([...steps]);
      setAuthenticating(false);
      const elapsed = (performance.now() - pipelineStart.current) / 1000;
      setPipelineTime(elapsed);
      const method = tab === 'qr' ? 'Dynamic QR' : 'Classroom PIN';
      addCheckIn(student.id, method);
      setBiometricDone(true);
      pushToast('Attendance verified — QR/PIN + BLE proximity confirmed');
      setPinDigits(['', '', '', '']);
    }, 2800);

    return () => {
      clearTimeout(step1);
      clearTimeout(step2);
      clearTimeout(step3);
      clearTimeout(step4);
    };
  };

  const handleAuthenticate = () => {
    setShowBiometric(false);
    runPipeline();
  };

  const totalConducted = studentCourses.reduce((sum, c) => sum + c.conducted, 0);
  const totalAttended = studentCourses.reduce((sum, c) => sum + c.attended, 0);
  const overallPct = Math.round((totalAttended / totalConducted) * 100);
  const below75 = studentCourses.filter((c) => (c.attended / c.conducted) * 100 < 75).length;

  const credSecs = Math.ceil(cred.remainingMs / 1000);

  const filteredNotes = selectedNoteSubject === 'all'
    ? classNotes
    : classNotes.filter((n) => n.subjectCode === selectedNoteSubject);

  const uniqueSubjects = Array.from(new Set(classNotes.map((n) => `${n.subjectCode}|${n.subjectName}`)))
    .map((s) => { const [code, name] = s.split('|'); return { code, name }; });

  const canSubmit = bleInRange && !alreadyCheckedIn && (tab === 'qr' || (tab === 'pin' && pinComplete));

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      {/* Guardian warning banner */}
      {(guardianFailed || spoofed) && (
        <div className={`mb-4 flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between ${
          guardianFailed
            ? 'border-rose-300 bg-rose-50'
            : 'border-amber-300 bg-amber-50'
        }`}>
          <div className="flex items-center gap-3">
            <AlertTriangle className={`h-5 w-5 shrink-0 ${guardianFailed ? 'text-rose-600' : 'text-amber-600'}`} />
            <div>
              <p className="text-sm font-bold text-slate-800">
                {guardianFailed
                  ? 'Action Required: Registered guardian contact unreachable 5 times.'
                  : 'Duplicate/Spoofed Contact Number detected — guardian phone matches student phone.'}
              </p>
              <p className="text-xs text-slate-500">Update verified number to restore portal access.</p>
            </div>
          </div>
          <button
            onClick={() => setShowGuardianModal(true)}
            className="shrink-0 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Update Number
          </button>
        </div>
      )}

      {/* BLE range warning */}
      {!bleInRange && !alreadyCheckedIn && (
        <div className="mb-4 flex items-center gap-3 rounded-lg border border-rose-300 bg-rose-50 p-4">
          <MapPin className="h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="text-sm font-bold text-slate-800">Device out of classroom BLE range</p>
            <p className="text-xs text-slate-500">Attendance requires both a valid QR/PIN AND Bluetooth proximity to the classroom beacon. Move within range to check in.</p>
          </div>
        </div>
      )}

      {/* Attendance summary cards */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <TrendingUp className="h-4 w-4 text-[#1e3a8a]" />
            Overall Attendance
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{overallPct}%</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
            <div
              className={`h-full rounded-full ${overallPct >= 75 ? 'bg-emerald-500' : overallPct >= 65 ? 'bg-amber-500' : 'bg-rose-500'}`}
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <ClipboardCheck className="h-4 w-4 text-[#1e3a8a]" />
            Classes Attended
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{totalAttended} / {totalConducted}</p>
          <p className="mt-1 text-xs text-slate-400">{totalConducted - totalAttended} classes missed</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <AlertCircle className="h-4 w-4 text-[#1e3a8a]" />
            Subjects Below 75%
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{below75}</p>
          <p className="mt-1 text-xs text-slate-400">Require attention</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        {/* Left: Check-in card */}
        <div className="lg:col-span-2">
          <div className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">Mark Attendance</h3>
              <span className="flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#1e3a8a] ring-1 ring-blue-200">
                <Zap className="h-3 w-3" /> Sub-10s Pipeline
              </span>
            </div>

            {/* Combined anti-proxy banner */}
            <div className="mb-4 flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2.5">
              <Link2 className="h-4 w-4 shrink-0 text-[#1e3a8a]" />
              <div>
                <p className="text-xs font-bold text-[#1e3a8a]">Dual-Layer Anti-Proxy Verification</p>
                <p className="text-[11px] text-slate-500">QR / PIN + BLE proximity checked together — prevents remote proxy attendance.</p>
              </div>
            </div>

            {/* BLE status indicator — always visible */}
            <div className={`mb-4 flex items-center gap-2 rounded-md border px-3 py-2.5 text-xs font-medium ${
              bleInRange
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}>
              <Bluetooth className={`h-4 w-4 ${bleInRange ? 'text-emerald-600' : 'text-rose-600'}`} />
              <div className="flex-1">
                <span className="font-semibold">BLE Proximity: {bleInRange ? 'In Range' : 'Out of Range'}</span>
                <p className="text-[10px] text-slate-400">Mandatory companion check for all methods</p>
              </div>
              <div className="flex items-center gap-1.5">
                <Signal className={`h-3.5 w-3.5 ${bleInRange ? 'text-emerald-600' : 'text-rose-600'}`} />
                <span className="font-mono text-[11px]">{bleRssi} dBm</span>
              </div>
            </div>

            {alreadyCheckedIn && !biometricDone && (
              <div className="mb-4 flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Attendance already marked for this session.
              </div>
            )}

            {bleRejection && (
              <div className="mb-4 flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                <XCircle className="h-4 w-4" />
                Rejected: Device not in classroom BLE range. QR/PIN alone is not sufficient.
              </div>
            )}

            {/* Tabs — only QR and PIN, no standalone BLE */}
            <div className="mb-5 flex gap-0.5 rounded-md border border-slate-200 bg-slate-100 p-0.5">
              {([
                { key: 'qr' as const, label: 'Scan QR', icon: ScanLine },
                { key: 'pin' as const, label: 'Enter PIN', icon: KeyRound },
              ] as const).map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded px-2 py-2 text-xs font-medium transition-all ${
                    tab === key
                      ? 'bg-white text-[#1e3a8a] shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {/* QR tab */}
            {tab === 'qr' && (
              <div className="flex flex-col items-center gap-4 py-2">
                {qrScanned ? (
                  <div className="flex flex-col items-center gap-3 py-6">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 ring-2 ring-emerald-200">
                      <CheckCircle2 className="h-8 w-8 text-emerald-600" />
                    </div>
                    <p className="text-sm font-semibold text-emerald-700">Attendance Marked Successfully</p>
                    <p className="text-center text-xs text-slate-500">QR code verified and attendance recorded for this session.</p>
                    {!biometricDone && (
                      <button
                        onClick={() => {
                          setQrScanned(false);
                          setScannerActive(false);
                        }}
                        className="mt-2 flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                      >
                        <ScanLine className="h-3.5 w-3.5" />
                        Scan Again
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    {!scannerActive ? (
                      <div className="flex flex-col items-center gap-4 py-6">
                        <div className="flex h-28 w-28 items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50">
                          <ScanLine className="h-10 w-10 text-slate-300" />
                        </div>
                        <p className="text-center text-xs text-slate-500">Tap below to open your camera and scan the projector QR code</p>
                        <button
                          onClick={() => setScannerActive(true)}
                          className="flex items-center gap-2 rounded-md bg-[#1e3a8a] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e3a8a]/90"
                        >
                          <ScanLine className="h-4 w-4" />
                          Start Camera Scan
                        </button>
                      </div>
                    ) : (
                      <QRScanner
                        isActive={scannerActive}
                        onScan={async (decoded) => {
                          setScannerActive(false);

                          if (alreadyCheckedIn) {
                            pushToast('Attendance already marked for this session', 'info');
                            return;
                          }

                          if (!bleInRange) {
                            pushToast('QR scanned but BLE proximity required — move closer to classroom beacon', 'error');
                            return;
                          }

                          try {
                            const { data: sessionData, error: sessionError } = await supabase
                              .from('attendance_sessions')
                              .select('id, course, semester, section, subject, is_active')
                              .eq('id', decoded)
                              .maybeSingle();

                            if (sessionError || !sessionData) {
                              pushToast('Invalid QR code — attendance session not found', 'error');
                              return;
                            }

                            if (!sessionData.is_active) {
                              pushToast('This attendance session has been closed by the teacher', 'error');
                              return;
                            }

                            const { data: existing } = await supabase
                              .from('attendance_records')
                              .select('id')
                              .eq('session_id', sessionData.id)
                              .eq('student_id', student.id)
                              .maybeSingle();

                            if (existing) {
                              pushToast('You have already marked attendance for this session', 'info');
                              return;
                            }

                            const { error: insertError } = await supabase
                              .from('attendance_records')
                              .insert({
                                session_id: sessionData.id,
                                student_id: student.id,
                                student_name: student.name,
                                roll_no: student.rollNo,
                                method: 'Dynamic QR',
                              });

                            if (insertError) {
                              if (insertError.code === '23505') {
                                pushToast('You have already marked attendance for this session', 'info');
                              } else {
                                pushToast('Failed to record attendance — please try again', 'error');
                              }
                              return;
                            }

                            setQrScanned(true);
                            addCheckIn(student.id, 'Dynamic QR');
                            pushToast(`Attendance verified for ${sessionData.subject} (${sessionData.course}, Sec ${sessionData.section}, ${sessionData.semester})`);
                          } catch {
                            pushToast('Failed to validate QR code — check your connection', 'error');
                          }
                        }}
                      />
                    )}
                    {/* Combined requirement indicator */}
                    <div className="flex w-full items-center justify-center gap-2 rounded-md bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                      <ScanLine className="h-3.5 w-3.5 text-[#1e3a8a]" />
                      <span className="font-medium">QR Scan</span>
                      <span className="text-slate-300">+</span>
                      <Bluetooth className={`h-3.5 w-3.5 ${bleInRange ? 'text-emerald-600' : 'text-rose-500'}`} />
                      <span className={`font-medium ${bleInRange ? 'text-emerald-600' : 'text-rose-500'}`}>BLE Proximity</span>
                      <span className="text-slate-300">&rarr;</span>
                      <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                      <span className="font-medium text-slate-400">Verified</span>
                    </div>
                    {!bleInRange && !qrScanned && (
                      <p className="text-center text-[11px] font-medium text-rose-500">BLE proximity required — move closer to classroom beacon</p>
                    )}
                  </>
                )}
              </div>
            )}

            {/* PIN tab */}
            {tab === 'pin' && (
              <div className="flex flex-col items-center gap-4 py-4">
                <p className="text-xs text-slate-500">Enter the 4-digit Micro-PIN shown on projector</p>
                <div className="flex gap-2 sm:gap-3" onPaste={handlePinPaste}>
                  {pinDigits.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => { pinRefs.current[i] = el; }}
                      value={d}
                      onChange={(e) => handlePinChange(i, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !pinDigits[i] && i > 0) {
                          pinRefs.current[i - 1]?.focus();
                        }
                      }}
                      maxLength={1}
                      inputMode="numeric"
                      aria-label={`PIN digit ${i + 1}`}
                      className="h-14 w-12 rounded-md border border-slate-300 bg-white text-center font-mono text-2xl font-bold text-slate-800 focus:border-[#1e3a8a] focus:outline-none sm:h-16 sm:w-14"
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Clock className="h-3 w-3" />
                  PIN valid for {credSecs}s
                </div>
                {/* Combined requirement indicator */}
                <div className="flex w-full items-center justify-center gap-2 rounded-md bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
                  <KeyRound className="h-3.5 w-3.5 text-[#1e3a8a]" />
                  <span className="font-medium">PIN Code</span>
                  <span className="text-slate-300">+</span>
                  <Bluetooth className={`h-3.5 w-3.5 ${bleInRange ? 'text-emerald-600' : 'text-rose-500'}`} />
                  <span className={`font-medium ${bleInRange ? 'text-emerald-600' : 'text-rose-500'}`}>BLE Proximity</span>
                  <span className="text-slate-300">→</span>
                  <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                  <span className="font-medium text-slate-400">Verified</span>
                </div>
                {pinComplete && !biometricDone && (
                  <button
                    onClick={startPipeline}
                    disabled={!canSubmit}
                    className="flex items-center gap-2 rounded-md bg-[#1e3a8a] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e3a8a]/90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Fingerprint className="h-4 w-4" />
                    Verify & Submit
                  </button>
                )}
                {!bleInRange && pinComplete && (
                  <p className="text-center text-[11px] font-medium text-rose-500">BLE proximity required — move closer to classroom beacon</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Pipeline + Academic overview */}
        <div className="lg:col-span-3 space-y-5">
          {/* Pipeline visualization */}
          {(biometricDone || authenticating) && (
            <div className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800">Check-In Pipeline</h3>
                {biometricDone && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Completed in {pipelineTime.toFixed(1)}s
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                {pipelineSteps.map((step, i) => (
                  <div key={i} className="flex items-center gap-2 sm:flex-1">
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all ${
                      step.done
                        ? 'border-emerald-500 bg-emerald-50'
                        : 'border-slate-200 bg-slate-50'
                    }`}>
                      {step.done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className={`text-xs font-medium ${step.done ? 'text-slate-700' : 'text-slate-400'}`}>
                        {step.label}
                      </p>
                      {step.sublabel && (
                        <p className={`text-[10px] ${step.done ? 'text-slate-400' : 'text-slate-300'}`}>
                          {step.sublabel}
                        </p>
                      )}
                    </div>
                    {i < pipelineSteps.length - 1 && (
                      <div className={`hidden h-0.5 w-8 sm:block ${step.done ? 'bg-emerald-300' : 'bg-slate-200'}`} />
                    )}
                  </div>
                ))}
              </div>
              {biometricDone && (
                <p className="mt-3 text-center text-xs font-semibold text-emerald-600 sm:text-left">
                  Attendance completed in {pipelineTime.toFixed(1)} seconds — QR/PIN + BLE proximity confirmed
                </p>
              )}
            </div>
          )}

          {/* Subject-wise attendance table */}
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
                          <span className={`rounded px-2 py-1 text-xs font-bold ${statusStyle(pct)}`}>
                            {pct}%
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`text-xs font-medium ${pct >= 75 ? 'text-emerald-600' : pct >= 65 ? 'text-amber-600' : 'text-rose-600'}`}>
                            {statusLabel(pct)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* OD Status Ledger */}
          <div className="rounded-lg border border-slate-300 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
              <Shield className="h-4 w-4 text-[#1e3a8a]" />
              <h3 className="text-sm font-bold text-slate-800">Official Duty (OD) Status Ledger</h3>
            </div>
            {studentExemptions.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8">
                <Shield className="h-8 w-8 text-slate-200" />
                <p className="text-sm text-slate-400">No active OD credits. Attendance is calculated on lecture presence.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {studentExemptions.map((e) => (
                  <div key={e.id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{e.category === 'Other' ? e.customCategory : e.category}</p>
                      <p className="text-xs text-slate-400">{e.fromDate} → {e.toDate}</p>
                    </div>
                    <div className="text-right">
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 className="h-3 w-3" /> {e.status}
                      </span>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400">{e.referenceId}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Class Notes */}
          <div className="rounded-lg border border-slate-300 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3">
              <div className="flex items-center gap-2">
                <StickyNote className="h-4 w-4 text-[#1e3a8a]" />
                <h3 className="text-sm font-bold text-slate-800">Class Notes</h3>
              </div>
              <select
                value={selectedNoteSubject}
                onChange={(e) => setSelectedNoteSubject(e.target.value)}
                className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-600 focus:outline-none"
              >
                <option value="all">All Subjects</option>
                {uniqueSubjects.map((s) => (
                  <option key={s.code} value={s.code}>{s.name}</option>
                ))}
              </select>
            </div>
            {filteredNotes.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8">
                <BookOpen className="h-8 w-8 text-slate-200" />
                <p className="text-sm text-slate-400">No notes available for this subject.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredNotes.map((n) => (
                  <div key={n.id} className="px-5 py-4">
                    <div className="mb-1 flex items-center justify-between">
                      <p className="text-sm font-semibold text-slate-700">{n.topic}</p>
                      <span className="font-mono text-[11px] text-slate-400">{n.date}</span>
                    </div>
                    <p className="mb-1 text-[11px] font-medium text-[#1e3a8a]">{n.subjectCode} · {n.subjectName}</p>
                    <p className="text-xs leading-relaxed text-slate-600">{n.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Biometric modal */}
      {showBiometric && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="relative w-full max-w-sm rounded-lg border border-slate-300 bg-white p-8 text-center shadow-xl">
            <button
              onClick={() => setShowBiometric(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 ring-2 ring-[#1e3a8a]/30">
              <Fingerprint className="h-10 w-10 animate-pulse text-[#1e3a8a]" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">Confirm Your Identity</h3>
            <p className="mt-1 text-xs text-slate-500">Use fingerprint or device screen lock</p>
            <p className="mt-2 text-[11px] text-slate-400">Simulated WebAuthn · identity verified locally</p>
            <button
              onClick={handleAuthenticate}
              className="mt-6 w-full rounded-md bg-[#1e3a8a] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1e3a8a]/90"
            >
              Authenticate
            </button>
          </div>
        </div>
      )}

      {/* Guardian update modal */}
      {showGuardianModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-slate-300 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <PhoneCall className="h-4 w-4 text-[#1e3a8a]" /> Update Guardian Contact
              </h3>
              <button onClick={() => setShowGuardianModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-4 text-xs text-slate-500">
              Current: <span className="font-mono text-slate-700">{student.guardianPhone}</span>
              {spoofed && <span className="ml-2 font-semibold text-amber-600">(matches student phone — spoofed)</span>}
            </p>
            <input
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="+91 98XXX XXXXX"
              className="mb-4 w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[#1e3a8a] focus:outline-none"
            />
            <button
              onClick={() => {
                if (newPhone.trim()) {
                  updateGuardianPhone(student.id, newPhone.trim());
                  pushToast('Guardian contact updated');
                  setNewPhone('');
                  setShowGuardianModal(false);
                }
              }}
              className="w-full rounded-md bg-[#1e3a8a] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e3a8a]/90"
            >
              Verify & Update
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
