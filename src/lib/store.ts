import { createContext, useContext } from 'react';
import type {
  Student,
  Exemption,
  AICall,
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

export interface AppState {
  role: Role;
  page: PageId;
  setPage: (p: PageId) => void;
  students: Student[];
  checkIns: CheckInRecord[];
  exemptions: Exemption[];
  calls: AICall[];
  session: SessionState;
  toasts: Toast[];
  activities: ActivityLog[];
  proxyRecords: ProxyRecord[];
  setRole: (r: Role) => void;
  setRotationMs: (ms: number) => void;
  addCheckIn: (studentId: string, method: CheckInMethod) => void;
  overridePresent: (studentId: string) => void;
  addExemption: (
    studentIds: string[],
    category: DutyCategory,
    customCategory: string,
    fromDate: string,
    toDate: string,
    lectures: string,
    referenceId: string
  ) => void;
  endSession: () => void;
  resetSession: () => void;
  advanceCallAttempt: (callId: string) => void;
  updateGuardianPhone: (studentId: string, phone: string) => void;
  pushToast: (message: string, type?: Toast['type']) => void;
  dismissToast: (id: string) => void;
  logActivity: (message: string) => void;
}

export const AppContext = createContext<AppState | null>(null);

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
