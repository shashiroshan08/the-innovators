/*
# Create attendance sessions and records tables

1. New Tables
- `attendance_sessions`: Stores each active attendance session created by a teacher.
  - `id` (uuid, primary key) — the unique session ID embedded in the QR code
  - `course` (text, not null) — selected course/program
  - `semester` (text, not null) — selected semester
  - `section` (text, not null) — selected section
  - `subject` (text, not null) — selected subject
  - `teacher_id` (text, not null) — teacher who created the session
  - `is_active` (boolean, default true) — whether the session is currently live
  - `created_at` (timestamptz, default now)
- `attendance_records`: Stores individual student attendance check-ins linked to a session.
  - `id` (uuid, primary key)
  - `session_id` (uuid, foreign key to attendance_sessions.id)
  - `student_id` (text, not null) — student who checked in
  - `student_name` (text) — denormalized for display
  - `roll_no` (text) — denormalized for display
  - `method` (text, not null) — check-in method (e.g. 'Dynamic QR')
  - `created_at` (timestamptz, default now)
  - UNIQUE constraint on (session_id, student_id) to prevent duplicate attendance

2. Security
- Enable RLS on both tables.
- Allow anon + authenticated CRUD on both tables (single-tenant demo app, no sign-in required for attendance).
- attendance_records INSERT policy ensures no duplicate via the unique constraint.

3. Important Notes
- The UNIQUE constraint on attendance_records (session_id, student_id) is the database-level
  duplicate prevention mechanism. Even if two scans race, only one row will be inserted.
- attendance_sessions.is_active lets the teacher end a session, after which scans are rejected.
*/ 

CREATE TABLE IF NOT EXISTS attendance_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course text NOT NULL,
  semester text NOT NULL,
  section text NOT NULL,
  subject text NOT NULL,
  teacher_id text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE attendance_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_sessions" ON attendance_sessions;
CREATE POLICY "anon_select_sessions" ON attendance_sessions FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_sessions" ON attendance_sessions;
CREATE POLICY "anon_insert_sessions" ON attendance_sessions FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_sessions" ON attendance_sessions;
CREATE POLICY "anon_update_sessions" ON attendance_sessions FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_sessions" ON attendance_sessions;
CREATE POLICY "anon_delete_sessions" ON attendance_sessions FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS attendance_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES attendance_sessions(id) ON DELETE CASCADE,
  student_id text NOT NULL,
  student_name text,
  roll_no text,
  method text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE (session_id, student_id)
);

ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_records" ON attendance_records;
CREATE POLICY "anon_select_records" ON attendance_records FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_records" ON attendance_records;
CREATE POLICY "anon_insert_records" ON attendance_records FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_records" ON attendance_records;
CREATE POLICY "anon_update_records" ON attendance_records FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_records" ON attendance_records;
CREATE POLICY "anon_delete_records" ON attendance_records FOR DELETE
  TO anon, authenticated USING (true);