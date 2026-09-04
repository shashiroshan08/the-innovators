import { useEffect, useState } from 'react';
import { useApp } from '@/lib/store';
import { useAuth } from '@/lib/auth';
import { UNIVERSITY_NAME } from '@/lib/mockData';
import { GraduationCap, LogOut, User, Loader2, ChevronDown, FlaskConical } from 'lucide-react';

export function TopNav() {
  const { setPage } = useApp();
  const { profile, signOut, loading, isDemo } = useAuth();
  const [now, setNow] = useState(new Date());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-US', { hour12: false });

  const initials = profile?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() ?? '?';

  const handleLogout = async () => {
    setMenuOpen(false);
    await signOut();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-blue-900/30 bg-[#1e3a8a] shadow-md">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between px-4 py-2.5 sm:px-6">
        <button
          onClick={() => setPage(profile?.role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard')}
          className="flex items-center gap-3"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded bg-white/10 ring-1 ring-white/20">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <div className="text-left">
            <h1 className="text-sm font-bold tracking-tight text-white">EduAttend</h1>
            <p className="hidden text-[11px] font-medium text-blue-200 sm:block">{UNIVERSITY_NAME} · Academic Portal</p>
          </div>
        </button>

        <div className="flex items-center gap-3">
          {isDemo && (
            <span className="hidden items-center gap-1.5 rounded border border-amber-400/40 bg-amber-500/20 px-2 py-1 text-[10px] font-semibold text-amber-300 sm:flex">
              <FlaskConical className="h-3 w-3" />
              DEMO MODE
            </span>
          )}
          <div className="hidden text-right md:block">
            <p className="text-[11px] font-medium text-blue-200">{dateStr}</p>
            <p className="font-mono text-[11px] text-blue-100">{timeStr}</p>
          </div>

          {loading ? (
            <Loader2 className="h-5 w-5 animate-spin text-white/70" />
          ) : profile ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-lg bg-white/10 px-2 py-1.5 ring-1 ring-white/20 transition-colors hover:bg-white/20"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded bg-[#1e3a8a] text-xs font-bold text-white">
                  {initials}
                </div>
                <span className="hidden text-xs font-semibold text-white sm:inline">{profile.full_name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-white/70" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 top-full z-50 mt-1 w-56 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
                    <div className="border-b border-slate-100 px-4 py-3">
                      <p className="text-sm font-semibold text-slate-800">{profile.full_name}</p>
                      <p className="text-xs text-slate-500">{profile.email}</p>
                      <span className="mt-1.5 inline-block rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold capitalize text-[#1e3a8a] ring-1 ring-blue-200">
                        {profile.role}
                      </span>
                    </div>
                    <button
                      onClick={() => { setMenuOpen(false); setPage(profile.role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard'); }}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50"
                    >
                      <User className="h-4 w-4 text-slate-400" />
                      Dashboard
                    </button>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 border-t border-slate-100 px-4 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
