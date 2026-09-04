import { useApp } from '@/lib/store';
import { ShieldAlert, ShieldCheck, AlertTriangle, CheckCircle2 } from 'lucide-react';

function statusConfig(status: string) {
  switch (status) {
    case 'Blocked':
      return { icon: ShieldAlert, color: 'text-rose-600', bg: 'bg-rose-50', ring: 'ring-rose-200', label: 'Blocked' };
    case 'Suspicious':
      return { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50', ring: 'ring-amber-200', label: 'Suspicious' };
    default:
      return { icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', ring: 'ring-emerald-200', label: 'Verified' };
  }
}

export function ProxyDetection() {
  const { proxyRecords } = useApp();

  const blocked = proxyRecords.filter((p) => p.status === 'Blocked').length;
  const suspicious = proxyRecords.filter((p) => p.status === 'Suspicious').length;
  const verified = proxyRecords.filter((p) => p.status === 'Verified').length;

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
          <ShieldAlert className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Proxy Detection</h2>
          <p className="text-sm text-slate-500">Spoofed contacts, duplicate devices and suspicious check-in attempts</p>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-700">
            <ShieldAlert className="h-4 w-4" /> Blocked
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-700">{blocked}</p>
          <p className="mt-1 text-xs text-rose-500">Guardian number conflicts</p>
        </div>
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-700">
            <AlertTriangle className="h-4 w-4" /> Suspicious
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-700">{suspicious}</p>
          <p className="mt-1 text-xs text-amber-500">Duplicate devices / repeated attempts</p>
        </div>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-4 w-4" /> Verified
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">{verified}</p>
          <p className="mt-1 text-xs text-emerald-500">Normal check-ins</p>
        </div>
      </div>

      <div className="rounded-lg border border-slate-300 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3">
          <h3 className="text-sm font-bold text-slate-800">Proxy Detection Log</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-[11px] uppercase tracking-wider text-slate-500">
                <th className="px-5 py-2 font-semibold">Time</th>
                <th className="px-5 py-2 font-semibold">Roll No</th>
                <th className="px-5 py-2 font-semibold">Student Name</th>
                <th className="px-5 py-2 font-semibold">Status</th>
                <th className="px-5 py-2 font-semibold">Reason</th>
              </tr>
            </thead>
            <tbody>
              {proxyRecords.map((p) => {
                const cfg = statusConfig(p.status);
                const Icon = cfg.icon;
                return (
                  <tr key={p.id} className="border-b border-slate-100 transition-colors hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono text-xs text-slate-400">{p.timestamp}</td>
                    <td className="px-5 py-3 font-mono text-xs text-slate-500">{p.rollNo}</td>
                    <td className="px-5 py-3 font-medium text-slate-700">{p.studentName}</td>
                    <td className="px-5 py-3">
                      <span className={`flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold ring-1 ${cfg.bg} ${cfg.color} ${cfg.ring}`}>
                        <Icon className="h-3 w-3" /> {cfg.label}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-600">{p.reason}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <div>
          <p className="text-xs font-bold text-slate-700">How Proxy Detection Works</p>
          <p className="mt-1 text-xs text-slate-500">
            The system flags students whose guardian phone number matches their own number (spoofed contact), detects duplicate device IDs across check-ins, and monitors repeated QR scan attempts. Flagged students are blocked from attendance until verified.
          </p>
        </div>
      </div>
    </div>
  );
}
