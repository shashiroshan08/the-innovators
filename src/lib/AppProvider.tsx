import { createContext, useState, useCallback, useRef, type ReactNode } from 'react';
import {
  initialStudents,
  initialExemptions,
  initialSession,
  initialProxyRecords,
  SESSION_DURATION_SEC,
  UNIVERSITY_NAME,
} from './mockData';
import type {
  Student,
  Exemption,
  AICall,
  CallStatus,
  CheckInRecord,
  SessionState,
  Role,
  DutyCategory,
  CheckInMethod,
  Toast,
  ActivityLog,
  ProxyRecord,
  PageId,
} from './types';
import { AppContext, type AppState } from './store';

const SUBJECT = 'Distributed Systems';

function makeTranscript(name: string, date: string): string {
  return `Hello, this is the automated academic alert from ${UNIVERSITY_NAME}. Your ward, ${name}, was absent for ${SUBJECT} on ${date}. A detailed summary has been sent to your registered number.`;
}

function genExecTime(): string {
  return (3 + Math.random() * 5).toFixed(1) + 's';
}

function nowTime(): string {
  return new Date().toLocaleTimeString('en-US', { hour12: false });
}

const DEFAULT_PAGES: Record<Role, PageId> = {
  teacher: 'teacher-dashboard',
  adjustments: 'duty-exemptions',
  student: 'student-dashboard',
  admin: 'guardian-escalation',
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>('teacher');
  const [page, setPage] = useState<PageId>('live-session');
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>([]);
  const [exemptions, setExemptions] = useState<Exemption[]>(initialExemptions);
  const [calls, setCalls] = useState<AICall[]>([]);
  const [session, setSession] = useState<SessionState>(initialSession);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [proxyRecords] = useState<ProxyRecord[]>(initialProxyRecords);

  const checkInsRef = useRef<CheckInRecord[]>([]);
  checkInsRef.current = checkIns;
  const exemptionsRef = useRef<Exemption[]>([]);
  exemptionsRef.current = exemptions;

  const pushToast = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const logActivity = useCallback((message: string) => {
    setActivities((prev) => [
      { id: `act-${Date.now()}-${Math.random()}`, message, timestamp: nowTime() },
      ...prev,
    ].slice(0, 50));
  }, []);

  const setRole = useCallback((r: Role) => {
    setRoleState(r);
    setPage(DEFAULT_PAGES[r]);
  }, []);

  const addCheckIn = useCallback((studentId: string, method: CheckInMethod) => {
    setStudents((prev) => {
      const stu = prev.find((s) => s.id === studentId);
      if (!stu) return prev;
      setCheckIns((c) => {
        if (c.some((r) => r.studentId === studentId)) return c;
        const execTime = genExecTime();
        return [
          {
            studentId,
            rollNo: stu.rollNo,
            name: stu.name,
            method,
            execTime,
            timestamp: nowTime(),
            status: 'Verified',
          },
          ...c,
        ];
      });
      return prev.map((s) =>
        s.id === studentId
          ? { ...s, attendancePct: Math.min(s.attendancePct + 1, 100) }
          : s
      );
    });
  }, []);

  const overridePresent = useCallback((studentId: string) => {
    setStudents((prev) => {
      const stu = prev.find((s) => s.id === studentId);
      if (!stu) return prev;
      setCheckIns((c) => {
        if (c.some((r) => r.studentId === studentId)) return c;
        return [
          {
            studentId,
            rollNo: stu.rollNo,
            name: stu.name,
            method: 'In-Person Verified' as CheckInMethod,
            execTime: '0.5s',
            timestamp: nowTime(),
            status: 'Verified',
          },
          ...c,
        ];
      });
      return prev.map((s) =>
        s.id === studentId
          ? { ...s, attendancePct: Math.min(s.attendancePct + 1, 100) }
          : s
      );
    });
    logActivity('Manual In-Person Override');
  }, [logActivity]);

  const addExemption = useCallback(
    (
      studentIds: string[],
      category: DutyCategory,
      customCategory: string,
      fromDate: string,
      toDate: string,
      lectures: string,
      referenceId: string
    ) => {
      const newExemptions: Exemption[] = [];
      setStudents((prev) =>
        prev.map((s) => {
          if (!studentIds.includes(s.id)) return s;
          newExemptions.push({
            id: `e${Date.now()}-${s.id}`,
            studentId: s.id,
            rollNo: s.rollNo,
            name: s.name,
            category,
            customCategory: category === 'Other' ? customCategory : undefined,
            fromDate,
            toDate,
            lectures,
            referenceId,
            status: 'Approved',
          });
          return { ...s, attendancePct: Math.min(s.attendancePct + 3, 100) };
        })
      );
      setExemptions((prev) => [...newExemptions, ...prev]);
      setCalls((prev) => prev.filter((c) => !studentIds.includes(c.studentId)));
      logActivity(`Retroactive attendance applied — ${studentIds.length} student(s) — ${category === 'Other' ? customCategory : category}`);
    },
    [logActivity]
  );

  const endSession = useCallback(() => {
    setSession((s) => ({ ...s, active: false, remainingSec: 0 }));
    const dateStr = new Date().toISOString().slice(0, 10);
    setStudents((prev) => {
      const absent = prev.filter(
        (s) =>
          !checkInsRef.current.some((c) => c.studentId === s.id) &&
          !exemptionsRef.current.some((e) => e.studentId === s.id)
      );
      const newCalls: AICall[] = absent.map((s, idx) => ({
        id: `call-${Date.now()}-${idx}`,
        studentId: s.id,
        studentName: s.name,
        rollNo: s.rollNo,
        guardianContact: s.guardianPhone,
        subject: SUBJECT,
        date: dateStr,
        status: 'Ringing...',
        attempts: 1,
        transcript: makeTranscript(s.name, dateStr),
      }));
      setCalls((c) => [...newCalls, ...c]);
      return prev;
    });
    logActivity('Attendance session locked');
  }, [logActivity]);

  const resetSession = useCallback(() => {
    setSession({
      ...initialSession,
      startedAt: Date.now(),
      remainingSec: SESSION_DURATION_SEC,
    });
    setCheckIns([]);
    setCalls([]);
    logActivity('New attendance session started');
  }, [logActivity]);

  const setRotationMs = useCallback((ms: number) => {
    setSession((s) => ({ ...s, rotationMs: ms }));
    logActivity(`QR/PIN rotation interval changed to ${ms / 1000}s`);
  }, [logActivity]);

  const advanceCallAttempt = useCallback((callId: string) => {
    setCalls((prev) =>
      prev.map((c): AICall => {
        if (c.id !== callId) return c;
        const next = c.attempts + 1;
        if (next >= 5) {
          setStudents((ss) =>
            ss.map((s) =>
              s.id === c.studentId ? { ...s, portalLocked: true } : s
            )
          );
          return { ...c, attempts: 5, status: 'Locked' };
        }
        const status = next % 2 === 0
          ? 'SMS/WhatsApp Dispatched'
          : `Unanswered (Attempt ${next}/5)`;
        return { ...c, attempts: next, status: status as CallStatus };
      })
    );
  }, []);

  const updateGuardianPhone = useCallback((studentId: string, phone: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const spoofed =
          phone.replace(/\s/g, '') === s.studentPhone.replace(/\s/g, '');
        return {
          ...s,
          guardianPhone: phone,
          portalLocked: false,
          spoofedContact: spoofed,
        };
      })
    );
    setCalls((prev) => prev.filter((c) => c.studentId !== studentId));
  }, []);

  const value: AppState = {
    role,
    page,
    setPage,
    students,
    checkIns,
    exemptions,
    calls,
    session,
    toasts,
    activities,
    proxyRecords,
    setRole,
    setRotationMs,
    addCheckIn,
    overridePresent,
    addExemption,
    endSession,
    resetSession,
    advanceCallAttempt,
    updateGuardianPhone,
    pushToast,
    dismissToast,
    logActivity,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
