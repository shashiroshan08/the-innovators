import { useApp } from '@/lib/store';
import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';

const ICONS = {
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
  error: XCircle,
};

const STYLES = {
  success: 'border-emerald-200 bg-white text-slate-700',
  info: 'border-blue-200 bg-white text-slate-700',
  warning: 'border-amber-200 bg-white text-slate-700',
  error: 'border-rose-200 bg-white text-slate-700',
};

const ICON_COLORS = {
  success: 'text-emerald-600',
  info: 'text-blue-600',
  warning: 'text-amber-600',
  error: 'text-rose-600',
};

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type];
        return (
          <div
            key={toast.id}
            className={`flex items-center gap-3 rounded-md border px-4 py-3 shadow-lg ${STYLES[toast.type]}`}
            style={{ animation: 'slideIn 0.2s ease-out' }}
          >
            <Icon className={`h-4 w-4 shrink-0 ${ICON_COLORS[toast.type]}`} />
            <span className="text-sm font-medium">{toast.message}</span>
            <button
              onClick={() => dismissToast(toast.id)}
              className="ml-2 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
