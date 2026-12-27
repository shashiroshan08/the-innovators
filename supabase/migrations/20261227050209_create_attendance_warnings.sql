/*
# Create attendance warnings table

1. New Tables
- `attendance_warnings`: one row per automated attendance warning issued to a student.
  - `id` (uuid, primary key, auto-generated)
  - `student_id` (text) — the student the warning was sent to
  - `roll_no` (text) — student roll number, kept for reporting
  - `student_name` (text) — student name at the time the warning was sent
  - `student_email` (text) — address the warning email was addressed to
  - `attendance_pct` (integer) — the attendance percentage stated in the warning
  - `course` (text) — the course the warning refers to (e.g. "CS402 - Distributed Systems")
  - `report_month` (text) — the report month the warning was raised from (e.g. "August 2026")
  - `emailed` (boolean) — true only when the email was actually handed to the email provider
  - `created_at` (timestamptz, default now())

2. Security
- RLS is enabled. No client-facing policies or grants are added: this table is
  intentionally NOT readable or writable through the browser Data API because it
  contains student contact details. Rows are written only by the
  `send-attendance-warning` edge function using the service role.
- `service_role` is granted SELECT and INSERT so the edge function can log warnings.
  service_role bypasses RLS but still requires these grants.
*/

CREATE TABLE IF NOT EXISTS attendance_warnings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id text NOT NULL,
  roll_no text NOT NULL,
  student_name text NOT NULL,
  student_email text NOT NULL,
  attendance_pct integer NOT NULL,
  course text NOT NULL,
  report_month text NOT NULL,
  emailed boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE attendance_warnings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON attendance_warnings TO service_role;
