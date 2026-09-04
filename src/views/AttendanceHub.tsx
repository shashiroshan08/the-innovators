import { useState } from 'react';
import { useApp } from '@/lib/store';
import type { DutyCategory } from '@/lib/types';
import {
  CalendarCheck,
  Users,
  FileText,
  CheckCircle2,
  X,
  Shield,
  Trophy,
  Stethoscope,
  Dumbbell,
  MoreHorizontal,
} from 'lucide-react';

const CATEGORIES: { key: DutyCategory; icon: typeof Shield; color: string }[] = [
  { key: 'NCC / NSS Camp', icon: Shield, color: 'text-blue-600' },
  { key: 'Cultural Fest / Tech Symposium', icon: Trophy, color: 'text-amber-600' },
  { key: 'Sports Tournament', icon: Dumbbell, color: 'text-emerald-600' },
  { key: 'Medical / Authorized Leave', icon: Stethoscope, color: 'text-rose-600' },
  { key: 'Tech Symposium', icon: Trophy, color: 'text-violet-600' },
  { key: 'Other', icon: MoreHorizontal, color: 'text-slate-600' },
];

export function AttendanceHub() {
  const { students, exemptions, addExemption, pushToast } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [category, setCategory] = useState<DutyCategory>('NCC / NSS Camp');
  const [customCategory, setCustomCategory] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [fromDate, setFromDate] = useState('2026-08-20');
  const [toDate, setToDate] = useState('2026-08-22');
  const [lectures, setLectures] = useState('All CS402 lectures');
  const [referenceId, setReferenceId] = useState('');
  const [search, setSearch] = useState('');

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(search.toLowerCase())
  );

  const toggleStudent = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map((s) => s.id));
    }
  };

  const handleApply = () => {
    if (selectedIds.length === 0) return;
    addExemption(
      selectedIds,
      category,
      customCategory,
      fromDate,
      toDate,
      lectures,
      referenceId || `REF-${Date.now().toString(36).toUpperCase()}`
    );
    pushToast('Retroactive attendance successfully applied');
    setSelectedIds([]);
    setCustomCategory('');
    setReferenceId('');
    setShowModal(false);
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Retroactive Duty & Leave Portal</h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage retroactive attendance adjustments for students representing the institution.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-md bg-[#1e3a8a] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1e3a8a]/90"
        >
          <CalendarCheck className="h-4 w-4" />
          Batch Exemption
        </button>
      </div>

      {/* Active exemptions */}
      <div className="mb-6">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
          Active On-Duty Exemptions ({exemptions.length})
        </h3>
        {exemptions.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-lg border border-slate-200 bg-white py-12">
            <Shield className="h-10 w-10 text-slate-200" />
            <p className="text-sm text-slate-400">No active exemptions. Apply a batch exemption to get started.</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {exemptions.map((e) => {
              const cat = CATEGORIES.find((c) => c.key === e.category);
              const Icon = cat?.icon ?? Shield;
              return (
                <div
                  key={e.id}
                  className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm transition-colors hover:border-slate-400"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className={`flex items-center gap-1.5 text-xs font-semibold ${cat?.color ?? 'text-slate-600'}`}>
                      <Icon className="h-3.5 w-3.5" />
                      {e.category === 'Other' ? e.customCategory : e.category}
                    </span>
                    <span className="flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <CheckCircle2 className="h-3 w-3" /> {e.status}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-800">{e.name}</p>
                  <p className="font-mono text-xs text-slate-400">{e.rollNo}</p>
                  <div className="mt-3 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <p><span className="text-slate-400">Dates:</span> {e.fromDate} → {e.toDate}</p>
                    <p><span className="text-slate-400">Lectures:</span> {e.lectures}</p>
                    <p><span className="text-slate-400">Ref ID:</span> <span className="font-mono text-slate-600">{e.referenceId}</span></p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Batch exemption modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-lg border border-slate-300 bg-white p-6 shadow-xl sm:rounded-lg">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">Batch Exemption — Retroactive Attendance</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-5">
              <label className="mb-2 block text-xs font-semibold text-slate-500">Duty Category</label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CATEGORIES.map(({ key, icon: Icon, color }) => (
                  <button
                    key={key}
                    onClick={() => setCategory(key)}
                    className={`flex items-center gap-2 rounded-md border px-3 py-2.5 text-left text-xs font-medium transition-all ${
                      category === key
                        ? 'border-[#1e3a8a] bg-blue-50 text-slate-800'
                        : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${color}`} />
                    {key}
                  </button>
                ))}
              </div>
              {category === 'Other' && (
                <input
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Enter custom duty category..."
                  className="mt-3 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[#1e3a8a] focus:outline-none"
                />
              )}
            </div>

            <div className="mb-5 grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-500">From Date</label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#1e3a8a] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-500">To Date</label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#1e3a8a] focus:outline-none"
                />
              </div>
            </div>

            <div className="mb-5">
              <label className="mb-1.5 block text-xs font-semibold text-slate-500">Affected Courses / Lectures</label>
              <input
                value={lectures}
                onChange={(e) => setLectures(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>

            <div className="mb-5">
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <FileText className="h-3.5 w-3.5" /> Event Approval Letter ID
              </label>
              <input
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
                placeholder="e.g. NCC-2026-0820"
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[#1e3a8a] focus:outline-none"
              />
            </div>

            <div className="mb-5">
              <div className="mb-2 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <Users className="h-3.5 w-3.5" /> Select Students ({selectedIds.length} selected)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={selectAll}
                    className="rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
                  >
                    {selectedIds.length === filtered.length && filtered.length > 0 ? 'Deselect All' : 'Select All'}
                  </button>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search..."
                    className="w-28 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none sm:w-32"
                  />
                </div>
              </div>
              <div className="max-h-48 space-y-1 overflow-y-auto rounded-md border border-slate-200 bg-slate-50 p-2">
                {filtered.map((s) => (
                  <label
                    key={s.id}
                    className="flex cursor-pointer items-center gap-3 rounded px-2 py-1.5 hover:bg-white"
                  >
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(s.id)}
                      onChange={() => toggleStudent(s.id)}
                      className="h-4 w-4 accent-[#1e3a8a]"
                    />
                    <span className="text-sm text-slate-700">{s.name}</span>
                    <span className="font-mono text-xs text-slate-400">{s.rollNo}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={handleApply}
              disabled={selectedIds.length === 0 || (category === 'Other' && !customCategory.trim())}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#1e3a8a] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1e3a8a]/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCircle2 className="h-4 w-4" />
              Apply Retroactive Attendance ({selectedIds.length})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
