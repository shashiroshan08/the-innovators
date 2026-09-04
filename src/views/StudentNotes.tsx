import { useState } from 'react';
import { classNotes } from '@/lib/mockData';
import { StickyNote, BookOpen, Search, Calendar } from 'lucide-react';

export function StudentNotes() {
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [expandedNote, setExpandedNote] = useState<string | null>(null);

  const uniqueSubjects = Array.from(new Set(classNotes.map((n) => `${n.subjectCode}|${n.subjectName}`)))
    .map((s) => { const [code, name] = s.split('|'); return { code, name }; });

  const filtered = classNotes.filter((n) => {
    const subjectMatch = selectedSubject === 'all' || n.subjectCode === selectedSubject;
    const searchMatch = search === '' ||
      n.topic.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase());
    return subjectMatch && searchMatch;
  });

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
          <StickyNote className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Class Notes</h2>
          <p className="text-sm text-slate-500">Subject-wise notes shared by your faculty</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedSubject('all')}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedSubject === 'all'
                ? 'border-[#1e3a8a] bg-blue-50 text-[#1e3a8a]'
                : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
            }`}
          >
            All Subjects
          </button>
          {uniqueSubjects.map((s) => (
            <button
              key={s.code}
              onClick={() => setSelectedSubject(s.code)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedSubject === s.code
                  ? 'border-[#1e3a8a] bg-blue-50 text-[#1e3a8a]'
                  : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
              }`}
            >
              {s.code}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-[#1e3a8a] focus:outline-none sm:w-64"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-slate-200 bg-white py-16">
          <BookOpen className="h-12 w-12 text-slate-200" />
          <p className="text-sm font-medium text-slate-500">No notes found</p>
          <p className="text-xs text-slate-400">Try changing the subject filter or search query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((n) => {
            const isExpanded = expandedNote === n.id;
            return (
              <div key={n.id} className="rounded-lg border border-slate-300 bg-white p-5 shadow-sm transition-colors hover:border-slate-400">
                <div className="mb-2 flex items-center justify-between">
                  <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#1e3a8a] ring-1 ring-blue-200">
                    {n.subjectCode} · {n.subjectName}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] text-slate-400">
                    <Calendar className="h-3 w-3" /> {n.date}
                  </span>
                </div>
                <h3 className="mb-2 text-sm font-bold text-slate-800">{n.topic}</h3>
                <p className={`text-xs leading-relaxed text-slate-600 ${isExpanded ? '' : 'line-clamp-3'}`}>
                  {n.content}
                </p>
                {n.content.length > 150 && (
                  <button
                    onClick={() => setExpandedNote(isExpanded ? null : n.id)}
                    className="mt-2 text-xs font-semibold text-[#1e3a8a] hover:underline"
                  >
                    {isExpanded ? 'Show less' : 'Read more'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
