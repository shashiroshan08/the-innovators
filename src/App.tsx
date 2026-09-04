import { useEffect, useState } from 'react';
import { AppProvider } from '@/lib/AppProvider';
import { useApp } from '@/lib/store';
import { AuthProvider, useAuth } from '@/lib/auth';
import { TopNav } from '@/components/TopNav';
import { Sidebar } from '@/components/Sidebar';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ToastContainer } from '@/components/ToastContainer';
import { TeacherConsole } from '@/views/TeacherConsole';
import { AttendanceHub } from '@/views/AttendanceHub';
import { StudentPortal } from '@/views/StudentPortal';
import { AdminHub } from '@/views/AdminHub';
import { FacultyDashboard } from '@/views/FacultyDashboard';
import { AttendanceReports } from '@/views/AttendanceReports';
import { SessionHistory } from '@/views/SessionHistory';
import { ODStatus } from '@/views/ODStatus';
import { AcademicRecords } from '@/views/AcademicRecords';
import { StudentNotes } from '@/views/StudentNotes';
import { AdminDashboard } from '@/views/AdminDashboard';
import { AttendanceAnalytics } from '@/views/AttendanceAnalytics';
import { ProxyDetection } from '@/views/ProxyDetection';
import { SystemLogs } from '@/views/SystemLogs';
import { StudentDashboard } from '@/views/StudentDashboard';
import { TeacherDashboard } from '@/views/TeacherDashboard';
import { RoleSelection } from '@/views/auth/RoleSelection';
import { StudentLogin } from '@/views/auth/StudentLogin';
import { TeacherLogin } from '@/views/auth/TeacherLogin';
import { StudentSignup } from '@/views/auth/StudentSignup';
import { ForgotPassword } from '@/views/auth/ForgotPassword';
import { ResetPassword } from '@/views/auth/ResetPassword';
import type { PageId } from '@/lib/types';

type AuthView = 'role-selection' | 'student-login' | 'teacher-login' | 'student-signup' | 'forgot-password' | 'reset-password';

const STUDENT_PAGES: PageId[] = ['student-dashboard', 'student-attendance', 'od-status', 'academic-records', 'student-notes'];
const TEACHER_PAGES: PageId[] = ['teacher-dashboard', 'live-session', 'duty-exemptions', 'attendance-reports', 'session-history', 'faculty-dashboard'];

function PageRouter() {
  const { page, setPage } = useApp();
  const { profile } = useAuth();

  useEffect(() => {
    if (!profile) return;
    const isStudent = profile.role === 'student';
    const studentAllowed = STUDENT_PAGES.includes(page);
    const teacherAllowed = TEACHER_PAGES.includes(page);

    if (isStudent && !studentAllowed) {
      setPage('student-dashboard');
    } else if (!isStudent && !teacherAllowed) {
      setPage('teacher-dashboard');
    }
  }, [profile, page, setPage]);

  switch (page) {
    case 'live-session':
      return <TeacherConsole />;
    case 'duty-exemptions':
      return <AttendanceHub />;
    case 'attendance-reports':
      return <AttendanceReports />;
    case 'session-history':
      return <SessionHistory />;
    case 'faculty-dashboard':
      return <FacultyDashboard />;
    case 'student-attendance':
      return <StudentPortal />;
    case 'od-status':
      return <ODStatus />;
    case 'academic-records':
      return <AcademicRecords />;
    case 'student-notes':
      return <StudentNotes />;
    case 'guardian-escalation':
      return <AdminHub />;
    case 'proxy-detection':
      return <ProxyDetection />;
    case 'attendance-analytics':
      return <AttendanceAnalytics />;
    case 'system-logs':
      return <SystemLogs />;
    case 'admin-dashboard':
      return <AdminDashboard />;
    case 'student-dashboard':
      return <StudentDashboard />;
    case 'teacher-dashboard':
      return <TeacherDashboard />;
    default:
      return profile?.role === 'student' ? <StudentDashboard /> : <TeacherDashboard />;
  }
}

function AuthGate() {
  const { session, profile, loading } = useAuth();
  const { setPage } = useApp();
  const [authView, setAuthView] = useState<AuthView>('role-selection');

  useEffect(() => {
    if (profile) {
      setPage(profile.role === 'student' ? 'student-dashboard' : 'teacher-dashboard');
    }
  }, [profile, setPage]);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes('reset-password')) {
      setAuthView('reset-password');
    }
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1e3a8a] border-t-transparent" />
          <p className="text-sm font-medium text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session || !profile) {
    switch (authView) {
      case 'student-login':
        return (
          <StudentLogin
            onBack={() => setAuthView('role-selection')}
            onSwitchToSignup={() => setAuthView('student-signup')}
            onForgotPassword={() => setAuthView('forgot-password')}
          />
        );
      case 'teacher-login':
        return (
          <TeacherLogin
            onBack={() => setAuthView('role-selection')}
            onForgotPassword={() => setAuthView('forgot-password')}
          />
        );
      case 'student-signup':
        return (
          <StudentSignup
            onBack={() => setAuthView('role-selection')}
            onSwitchToLogin={() => setAuthView('student-login')}
          />
        );
      case 'forgot-password':
        return <ForgotPassword onBack={() => setAuthView('role-selection')} />;
      case 'reset-password':
        return <ResetPassword onDone={() => setAuthView('role-selection')} />;
      default:
        return (
          <RoleSelection
            onSelectRole={(role) => setAuthView(role === 'student' ? 'student-login' : 'teacher-login')}
            onBack={() => setAuthView('role-selection')}
          />
        );
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      <TopNav />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <Breadcrumbs />
          <PageRouter />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AuthGate />
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
