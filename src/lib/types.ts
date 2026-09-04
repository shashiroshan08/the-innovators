export type Role = 'teacher' | 'adjustments' | 'student' | 'admin';

export type PageId =
  | 'live-session'
  | 'duty-exemptions'
  | 'attendance-reports'
  | 'session-history'
  | 'faculty-dashboard'
  | 'student-attendance'
  | 'od-status'
  | 'academic-records'
  | 'student-notes'
  | 'guardian-escalation'
  | 'proxy-detection'
  | 'attendance-analytics'
  | 'system-logs'
  | 'admin-dashboard'
  | 'student-dashboard'
  | 'teacher-dashboard';

export type CheckInMethod = 'Dynamic QR' | 'Classroom PIN' | 'BLE Proximity' | 'In-Person Verified';

export interface Student {
  id: string;
  rollNo: string;
  name: string;
  department: string;
  batch: string;
  guardianName: string;
  guardianPhone: string;
  studentPhone: string;
  attendancePct: number;
  spoofedContact: boolean;
  portalLocked: boolean;
}

export interface CheckInRecord {
  studentId: string;
  rollNo: string;
  name: string;
  method: CheckInMethod;
  execTime: string;
  timestamp: string;
  status: 'Verified' | 'Rejected';
  rejectionReason?: string;
}

export type DutyCategory =
  | 'NCC / NSS Camp'
  | 'Cultural Fest / Tech Symposium'
  | 'Sports Tournament'
  | 'Medical / Authorized Leave'
  | 'Tech Symposium'
  | 'Other';

export interface Exemption {
  id: string;
  studentId: string;
  rollNo: string;
  name: string;
  category: DutyCategory;
  customCategory?: string;
  fromDate: string;
  toDate: string;
  lectures: string;
  referenceId: string;
  status: 'Approved' | 'Pending';
}

export type CallStatus =
  | 'Connected (AI Speaking)'
  | 'Ringing...'
  | 'Unanswered (Attempt 1/5)'
  | 'Unanswered (Attempt 2/5)'
  | 'Unanswered (Attempt 3/5)'
  | 'Unanswered (Attempt 4/5)'
  | 'Unanswered (Attempt 5/5)'
  | 'SMS/WhatsApp Dispatched'
  | 'Locked';

export interface AICall {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  guardianContact: string;
  subject: string;
  date: string;
  status: CallStatus;
  attempts: number;
  transcript: string;
}

export interface SessionState {
  active: boolean;
  course: string;
  subject: string;
  department: string;
  semester: string;
  section: string;
  roomNo: string;
  startedAt: number;
  durationSec: number;
  remainingSec: number;
  rotationMs: number;
}

export interface Course {
  code: string;
  name: string;
  conducted: number;
  attended: number;
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

export interface ActivityLog {
  id: string;
  message: string;
  timestamp: string;
}

export type ProxyStatus = 'Verified' | 'Suspicious' | 'Blocked';

export interface ProxyRecord {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  status: ProxyStatus;
  reason: string;
  timestamp: string;
}

export interface SessionHistoryRecord {
  id: string;
  course: string;
  date: string;
  time: string;
  room: string;
  totalStudents: number;
  present: number;
  absent: number;
  methods: { qr: number; pin: number; ble: number; manual: number };
}

export interface AcademicRecord {
  semester: string;
  sgpa: number;
  credits: number;
  subjects: { code: string; name: string; grade: string; credits: number }[];
}

export interface NoteRecord {
  id: string;
  subjectCode: string;
  subjectName: string;
  topic: string;
  date: string;
  content: string;
}
