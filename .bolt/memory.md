# Project memory

## Product intent & audience

- Faculty/teacher-facing attendance management app (web, Vite + React).
- Core workflows: recording attendance in sessions, viewing session history, managing a student roster, generating reports, and sending attendance warning emails.
- Teachers can download monthly attendance reports as CSV from the Attendance Reports page.
- Clicking any student in the monthly report opens a slide-over panel with that student's attendance history; at-risk students (<75%) get a "Send Attendance Warning Email" button in the warning banner.

## Brand personality & voice

- Professional, functional tone suited to an administrative/education tool.
- UI copy is concise and action-oriented (e.g., "Download CSV", "Send Attendance Warning Email").

## Visual design & UX direction

- Built with Tailwind CSS, lucide-react icons; module imports use the `@/` alias.
- Export controls live in the page header of Attendance Reports: a month picker plus a "Download CSV" button.
- Quick stats accompany the export (report month, sessions held, average attendance, students tracked).
- Disabled-state pattern: download button is disabled when the selected month has no sessions.
- CSV report layout: header block with course/faculty details, per-session day-by-day rows (date, time, room, present/absent counts, attendance %), and a per-student summary with overall attendance and at-risk status.
- Student rows in the Student-wise Report table open a right-side slide-over panel listing each session (date, time, room) with Present/Absent/Excused status (Excused = approved duty exemption covering the date), overall and month-only attendance, and a warning banner when below 75%.
- Panel dismissal: X button, click outside, or Escape key.
- Warning email UX: button appears only inside the warning banner for at-risk students; shows a sending state, then a "Warning email sent" confirmation; button locks after sending to prevent accidental duplicate warnings.

## Decisions, constraints & rationale

- CSV is the export format; scope is monthly granularity.
- Export and the student drill-down panel are client-side generated from the app's existing session history and roster data structures.
- Attendance warning emails are sent via a server-side function so no email API key is exposed client-side; the function reads credentials from secure server storage. Email delivery is inactive until an email provider (e.g., Resend) is connected — connecting one enables delivery automatically.
- Every warning attempt is recorded in a secure database table (student, course, attendance %, month) regardless of whether delivery succeeds, giving a permanent audit log. The table uses row-level security so only authorized users can read it.
- Student email addresses are currently derived from roll numbers since the demo roster lacks real addresses — revisit with real persisted data.
- App still runs on in-memory demo/mock data for sessions and statuses; wiring export, panel, and warnings to real persisted attendance is a follow-up candidate.
- Disabled button chosen over empty-file download as empty-state handling.
- 75% is the attendance requirement threshold for at-risk/warning states.

## Open questions & assumptions

- Assumption: single course/faculty context per report; multi-course or multi-month range exports are unconfirmed needs.
- Which email provider should be connected (e.g., Resend), and should teachers be able to preview/edit the warning email before sending?
- Should duplicate warnings be allowed after a resend interval, or is one-per-student-per-month correct?
- Should warning history be surfaced in the UI (e.g., a "warned" badge or report column)?
- Should export, student history, and warnings pull from real persisted attendance instead of in-memory demo data?