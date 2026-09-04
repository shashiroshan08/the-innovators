import { useState } from 'react';
import { academicRecords } from '@/lib/mockData';
import { BookOpen, GraduationCap, Award, TrendingUp } from 'lucide-react';

function gradeColor(grade: string): string {
  if (grade.startsWith('A+')) return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200';
  if (grade.startsWith('A')) return 'bg-blue-50 text-blue-700 ring-1 ring-blue-200';
  if (grade.startsWith('B+')) return 'bg-amber-50 text-amber-700 ring-1 ring-amber-200';
  return 'bg-slate-50 text-slate-700 ring-1 ring-slate-200';
}

export function AcademicRecords() {
  const [openSemester, setOpenSemester] = useState<string | null>(academicRecords[0].semester);

  const cgpa = (academicRecords.reduce((sum, r) => sum + r.sgpa, 0) / academicRecords.length).toFixed(2);
  const totalCredits = academicRecords.reduce((sum, r) => sum + r.credits, 0);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-4 sm:px-6 sm:py-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1e3a8a]">
          <BookOpen className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">Academic Records</h2>
          <p className="text-sm text-slate-500">Semester-wise grades, SGPA and credit history</p>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <GraduationCap className="h-4 w-4 text-[#1e3a8a]" />
            CGPA
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{cgpa}</p>
          <p className="mt-1 text-xs text-slate-400">Out of 10.0</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Award className="h-4 w-4 text-[#1e3a8a]" />
            Total Credits
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{totalCredits}</p>
          <p className="mt-1 text-xs text-slate-400">Across {academicRecords.length} semesters</p>
        </div>
        <div className="rounded-lg border border-slate-300 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <TrendingUp className="h-4 w-4 text-[#1e3a8a]" />
            Current SGPA
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-800">{academicRecords[0].sgpa}</p>
          <p className="mt-1 text-xs text-slate-400">{academicRecords[0].semester}</p>
        </div>
      </div>

      <div className="space-y-3">
        {academicRecords.map((sem) => {
          const isOpen = openSemester === sem.semester;
          return (
            <div key={sem.semester} className="rounded-lg border border-slate-300 bg-white shadow-sm">
              <button
                onClick={() => setOpenSemester(isOpen ? null : sem.semester)}
                className="flex w-full items-center justify-between px-5 py-4"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-50 ring-1 ring-blue-200">
                    <BookOpen className="h-4 w-4 text-[#1e3a8a]" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-slate-800">{sem.semester}</p>
                    <p className="text-xs text-slate-400">{sem.subjects.length} subjects · {sem.credits} credits</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-[#1e3a8a]">{sem.sgpa}</span>
                  <svg className={`h-4 w-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>
              {isOpen && (
                <div className="border-t border-slate-100">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-left text-[11px] uppercase tracking-wider text-slate-500">
                          <th className="px-5 py-2 font-semibold">Code</th>
                          <th className="px-5 py-2 font-semibold">Subject</th>
                          <th className="px-5 py-2 font-semibold">Credits</th>
                          <th className="px-5 py-2 font-semibold">Grade</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sem.subjects.map((s) => (
                          <tr key={s.code} className="border-b border-slate-100">
                            <td className="px-5 py-3 font-mono text-xs text-slate-500">{s.code}</td>
                            <td className="px-5 py-3 font-medium text-slate-700">{s.name}</td>
                            <td className="px-5 py-3 text-slate-600">{s.credits}</td>
                            <td className="px-5 py-3">
                              <span className={`rounded px-2 py-1 text-xs font-bold ${gradeColor(s.grade)}`}>
                                {s.grade}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
