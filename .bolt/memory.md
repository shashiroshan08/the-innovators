# Project memory

## Product intent & audience

- Faculty/teacher-facing attendance management app (web, Vite + React).
- Core workflows: recording attendance in sessions, viewing session history, managing a student roster, generating reports.
- Teachers can download monthly attendance reports as CSV from the Attendance Reports page.
- Teachers can click any student in the monthly report to view that student's individual attendance history for the course in a slide-over panel.

## Brand personality & voice

- Professional, functional tone suited to an administrative/education tool.
- UI copy is concise and action-oriented (e.g., "Download CSV").

## Visual design & UX direction

- Built with Tailwind CSS, lucide-react icons; module imports use the `@/` alias.
- Export controls live in the page header of Attendance Reports: a month picker plus a "Download CSV" button.
- Quick stats accompany the export (report month, sessions held, average attendance, students tracked).
- Disabled-state pattern: download button is disabled when the selected month has no sessions, preventing empty reports.
- CSV report layout: header block with course/faculty details, per-session day-by-day rows (date, time, room, present/absent counts, attendance %), and a per-student summary with overall attendance and at-risk status.
- Student rows in the Student-wise Report table are clickable and open a right-side slide-over panel.
- Slide-over panel conventions: lists each session in the selected month (date, time, room) with Present/Absent/Excused status (Excused = approved duty exemption covering the date); shows overall attendance, month-only attendance, attended/total sessions, and a warning banner when below the 75% attendance requirement.
- Panel dismissal: X button, click outside, or Escape key.

## Decisions, constraints & rationale

- CSV is the chosen export format; scope is monthly granularity.
- Export and the student drill-down panel are client-side generated from the app's existing session history and student roster data structures.
- App currently runs on in-memory demo/mock data; per-session Present/Absent statuses in the panel are generated to match each student's overall attendance number rather than coming from saved records. Wiring both the export and the panel to real persisted attendance is a known follow-up candidate.
- Disabled button chosen over empty-file download as the empty-state handling.
- 75% is treated as the attendance requirement threshold for at-risk/warning states.

## Open questions & assumptions

- Assumption: single course/faculty context per report; multi-course or multi-month range exports are unconfirmed needs.
- Should the export and student history panel pull from a real database/persistence layer instead of in-memory demo data?
- Are additional export formats (PDF, Excel) or per-student/per-session drill-downs (e.g., beyond the monthly panel) desired?