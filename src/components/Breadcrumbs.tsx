import { useApp } from '@/lib/store';
import type { PageId } from '@/lib/types';
import { ChevronRight } from 'lucide-react';

const PAGE_TITLES: Record<PageId, string> = {
  'live-session': 'Live Attendance',
  'duty-exemptions': 'Duty & Exemptions',
  'attendance-reports': 'Attendance Reports',
  'session-history': 'Session History',
  'faculty-dashboard': 'Dashboard',
  'student-attendance': 'Attendance',
  'od-status': 'OD Status',
  'academic-records': 'Academic Records',
  'student-notes': 'Class Notes',
  'guardian-escalation': 'Guardian Escalation',
  'proxy-detection': 'Proxy Detection',
  'attendance-analytics': 'Attendance Analytics',
  'system-logs': 'System Logs',
  'admin-dashboard': 'Dashboard',
  'student-dashboard': 'Dashboard',
  'teacher-dashboard': 'Dashboard',
};

const SECTION_TITLES: Record<string, string> = {
  teacher: 'Faculty Console',
  adjustments: 'Faculty Console',
  student: 'Student Portal',
  admin: 'Administration',
};

export function Breadcrumbs() {
  const { role, page } = useApp();
  return (
    <div className="flex items-center gap-1.5 border-b border-slate-200 px-4 py-2.5 text-xs text-slate-500 sm:px-6">
      <span className="font-medium text-slate-400">Home</span>
      <ChevronRight className="h-3 w-3 text-slate-300" />
      <span className="font-medium text-slate-500">{SECTION_TITLES[role]}</span>
      <ChevronRight className="h-3 w-3 text-slate-300" />
      <span className="font-semibold text-slate-700">{PAGE_TITLES[page]}</span>
    </div>
  );
}
