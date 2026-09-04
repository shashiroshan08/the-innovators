import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { GraduationCap, User, Lock, AlertCircle, Loader2, ArrowLeft, Mail, FlaskConical } from 'lucide-react';

interface StudentLoginProps {
  onBack: () => void;
  onSwitchToSignup: () => void;
  onForgotPassword: () => void;
}

const DEMO_ENROLLMENT = 'SBU2500460';

export function StudentLogin({ onBack, onSwitchToSignup, onForgotPassword }: StudentLoginProps) {
  const { signIn, demoSignIn } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim() || !password) {
      setError('Please enter your enrollment number or email and password.');
      return;
    }

    setLoading(true);

    if (identifier.trim().toUpperCase() === DEMO_ENROLLMENT) {
      demoSignIn('student');
      setLoading(false);
      return;
    }

    let email = identifier.trim();

    if (!email.includes('@')) {
      const { data, error: queryError } = await supabase
        .from('profiles')
        .select('email')
        .eq('enrollment_number', email.toUpperCase())
        .eq('role', 'student')
        .maybeSingle();

      if (queryError || !data) {
        setLoading(false);
        setError('No student found with that enrollment number.');
        return;
      }
      email = data.email;
    }

    const { error: signInError } = await signIn(email, password);
    setLoading(false);

    if (signInError) {
      setError(signInError === 'Invalid login credentials'
        ? 'Invalid enrollment number or password.'
        : signInError);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[#1e3a8a] shadow-lg">
            <GraduationCap className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-800">Student Login</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to access your student dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          {error && (
            <div className="flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500">Enrollment Number or Email</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="21CS001 or student@university.edu"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[#1e3a8a] focus:outline-none focus:ring-1 focus:ring-[#1e3a8a]/30"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-500">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[#1e3a8a] focus:outline-none focus:ring-1 focus:ring-[#1e3a8a]/30"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1e3a8a] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e3a8a]/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Sign In'}
          </button>

          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={onForgotPassword}
              className="flex items-center gap-1 font-medium text-[#1e3a8a] hover:underline"
            >
              <Mail className="h-3 w-3" />
              Forgot password?
            </button>
            <button
              type="button"
              onClick={onSwitchToSignup}
              className="font-medium text-[#1e3a8a] hover:underline"
            >
              Create account
            </button>
          </div>
        </form>

        <button
          onClick={onBack}
          className="mt-6 flex w-full items-center justify-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to role selection
        </button>

        <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <div className="mb-2 flex items-center gap-1.5">
            <FlaskConical className="h-3.5 w-3.5 text-amber-600" />
            <p className="text-[11px] font-bold text-amber-700">DEMO MODE</p>
          </div>
          <p className="mb-2 text-[11px] text-amber-600">
            Use ID <span className="font-mono font-bold">{DEMO_ENROLLMENT}</span> with any password to explore the student portal.
          </p>
          <button
            type="button"
            onClick={() => {
              setIdentifier(DEMO_ENROLLMENT);
              setPassword('demo');
            }}
            className="w-full rounded-md border border-amber-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-amber-700 transition-colors hover:bg-amber-100"
          >
            Fill Demo ID
          </button>
        </div>
      </div>
    </div>
  );
}
