import { useApp } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import type { Role, PageId } from '@/lib/types';
import {
  LayoutDashboard,
  Radio,
  CalendarCheck,
  FileBarChart,
  History,
  GraduationCap,
  ScanLine,
  ShieldCheck,
  BookOpen,
  Bot,
  ShieldAlert,
  Terminal,
  StickyNote,
} from 'lucide-react';

interface NavItem {
  label: string;
  icon: typeof LayoutDashboard;
  page: PageId;
}

const NAV_BY_ROLE: Record<Role, NavItem[]> = {
  teacher: [
    { label: 'Dashboard', icon: LayoutDashboard, page: 'teacher-dashboard' },
    { label: 'Live Attendance', icon: Radio, page: 'live-session' },
    { label: 'Duty & Exemptions', icon: CalendarCheck, page: 'duty-exemptions' },
    { label: 'Attendance Reports', icon: FileBarChart, page: 'attendance-reports' },
    { label: 'Session History', icon: History, page: 'session-history' },
  ],
  adjustments: [
    { label: 'Dashboard', icon: LayoutDashboard, page: 'teacher-dashboard' },
    { label: 'Duty & Exemptions', icon: CalendarCheck, page: 'duty-exemptions' },
    { label: 'Attendance Reports', icon: FileBarChart, page: 'attendance-reports' },
    { label: 'Session History', icon: History, page: 'session-history' },
  ],
  student: [
    { label: 'Dashboard', icon: LayoutDashboard, page: 'student-dashboard' },
    { label: 'Attendance', icon: ScanLine, page: 'student-attendance' },
    { label: 'OD Status', icon: ShieldCheck, page: 'od-status' },
    { label: 'Academic Records', icon: BookOpen, page: 'academic-records' },
    { label: 'Class Notes', icon: StickyNote, page: 'student-notes' },
  ],
  admin: [
    { label: 'Dashboard', icon: LayoutDashboard, page: 'admin-dashboard' },
    { label: 'Attendance Analytics', icon: FileBarChart, page: 'attendance-analytics' },
    { label: 'Guardian Escalation', icon: Bot, page: 'guardian-escalation' },
    { label: 'Proxy Detection', icon: ShieldAlert, page: 'proxy-detection' },
    { label: 'System Logs', icon: Terminal, page: 'system-logs' },
  ],
};

const ROLE_LABELS: Record<Role, string> = {
  teacher: 'Faculty',
  adjustments: 'Faculty',
  student: 'Student',
  admin: 'Administrator',
};

export function Sidebar() {
  const { page, setPage } = useApp();
  const { profile } = useAuth();
  const authRole: Role = profile?.role === 'teacher' ? 'teacher' : 'student';
  const items = NAV_BY_ROLE[authRole];

  return (
    <aside className="sticky top-[57px] hidden h-[calc(100vh-57px)] w-56 shrink-0 overflow-y-auto border-r border-slate-200 bg-white lg:block">
      <nav className="flex flex-col gap-0.5 p-3">
        <p className="mb-2 px-3 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {ROLE_LABELS[authRole]} Menu
        </p>
        {items.map((item) => {
          const Icon = item.icon;
          const active = page === item.page;
          return (
            <button
              key={item.label}
              onClick={() => setPage(item.page)}
              className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-blue-50 text-[#1e3a8a] ring-1 ring-blue-200'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-[#1e3a8a]' : 'text-slate-400'}`} />
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="mt-auto px-4 pb-4 pt-4">
        <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-[#1e3a8a]">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-700">EduAttend v2.4</p>
              <p className="text-[10px] text-slate-400">Build 2026.08.23</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
