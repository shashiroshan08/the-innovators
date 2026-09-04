import { GraduationCap, User, ArrowRight, ShieldCheck } from 'lucide-react';

interface RoleSelectionProps {
  onSelectRole: (role: 'student' | 'teacher') => void;
  onBack: () => void;
}

export function RoleSelection({ onSelectRole, onBack }: RoleSelectionProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[#1e3a8a] shadow-lg">
            <GraduationCap className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-800">EduAttend</h1>
          <p className="mt-1 text-sm text-slate-500">Choose how you want to continue</p>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => onSelectRole('student')}
            className="group flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-[#1e3a8a] hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 ring-1 ring-blue-200 transition-colors group-hover:bg-[#1e3a8a]">
              <User className="h-6 w-6 text-[#1e3a8a] transition-colors group-hover:text-white" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-bold text-slate-800">Continue as Student</p>
              <p className="text-xs text-slate-500">Login or register with your enrollment number</p>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-[#1e3a8a]" />
          </button>

          <button
            onClick={() => onSelectRole('teacher')}
            className="group flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-[#1e3a8a] hover:shadow-md"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-50 ring-1 ring-emerald-200 transition-colors group-hover:bg-[#1e3a8a]">
              <ShieldCheck className="h-6 w-6 text-emerald-600 transition-colors group-hover:text-white" />
            </div>
            <div className="flex-1 text-left">
              <p className="text-sm font-bold text-slate-800">Continue as Teacher</p>
              <p className="text-xs text-slate-500">Login with your faculty ID and password</p>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-300 transition-colors group-hover:text-[#1e3a8a]" />
          </button>
        </div>

        <button
          onClick={onBack}
          className="mt-6 w-full text-center text-xs font-medium text-slate-400 hover:text-slate-600"
        >
          Back to home
        </button>
      </div>
    </div>
  );
}
