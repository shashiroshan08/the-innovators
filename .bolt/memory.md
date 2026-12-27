# Project memory

## Product intent & audience

- Faculty/teacher-facing attendance management app (web, Vite + React).
- Core workflows: recording attendance in sessions, viewing session history, managing a student roster, generating reports.
- New feature: teachers can download monthly attendance reports as CSV from the Attendance Reports page.

## Brand personality & voice

- Professional, functional tone suited to an administrative/education tool.
- UI copy is concise and action-oriented (e.g., "Download CSV").

## Visual design & UX direction

- Built with Tailwind CSS, lucide-react icons; module imports use the `@/` alias.
- Export controls live in the page header of Attendance Reports: a month picker plus a "Download CSV" button.
- Quick stats accompany the export (report month, sessions held, average attendance, students tracked).
- Disabled-state pattern: download button is disabled when the selected month has no sessions, preventing empty reports.
- CSV report layout: header block with course/faculty details, per-session day-by-day rows (date, time, room, present/absent counts, attendance %), and a per-student summary with overall attendance and at-risk status.

## Decisions, constraints & rationale

- CSV is the chosen export format; scope is monthly granularity.
- Export is client-side generated from the app's existing session history and student roster data structures.
- App currently runs on in-memory demo/mock data; reports reflect sample sessions, not persisted database records. Wiring the export to real persisted attendance is a known follow-up candidate.
- Disabled button chosen over empty-file download as the empty-state handling.

## Open questions & assumptions

- Assumption: single course/faculty context per report; multi-course or multi-month range exports are unconfirmed needs.
- Should the export pull from a real database/persistence layer instead of in-memory demo data?
- Are additional export formats (PDF, Excel) or per-student/per-session drill-downs desired?