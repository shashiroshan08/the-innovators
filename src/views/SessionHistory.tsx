import { sessionHistory } from '@/lib/mockData';
import { History, Monitor, KeyRound, Bluetooth, UserCheck } from 'lucide-react';

export function SessionHistory() {
  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
          <History className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Session History</h2>
          <p className="text-sm text-slate-500">Past attendance sessions and verification breakdown</p>
        </div>
      </div>

      <div className="space-y-4">
        {sessionHistory.map((h) => {
          const pct = Math.round((h.present / h.totalStudents) * 100);
          return (
            <div key={h.id} className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <p className="text-sm font-bold text-slate-800">{h.course}</p>
                  <p className="text-xs text-slate-500">{h.date} · {h.time} · Room {h.room}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Attendance</p>
                    <p className={`text-lg font-bold ${pct >= 75 ? 'text-emerald-600' : pct >= 65 ? 'text-amber-600' : 'text-rose-600'}`}>{pct}%</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400">Present</p>
                    <p className="text-lg font-bold text-slate-700">{h.present}/{h.totalStudents}</p>
                  </div>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
                  <Monitor className="h-4 w-4 text-[#1e3a8a]" />
                  <div>
                    <p className="text-[10px] text-slate-400">Dynamic QR</p>
                    <p className="text-sm font-bold text-slate-700">{h.methods.qr}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
                  <KeyRound className="h-4 w-4 text-blue-500" />
                  <div>
                    <p className="text-[10px] text-slate-400">Classroom PIN</p>
                    <p className="text-sm font-bold text-slate-700">{h.methods.pin}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
                  <Bluetooth className="h-4 w-4 text-emerald-500" />
                  <div>
                    <p className="text-[10px] text-slate-400">BLE Proximity</p>
                    <p className="text-sm font-bold text-slate-700">{h.methods.ble}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2">
                  <UserCheck className="h-4 w-4 text-amber-500" />
                  <div>
                    <p className="text-[10px] text-slate-400">In-Person</p>
                    <p className="text-sm font-bold text-slate-700">{h.methods.manual}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
