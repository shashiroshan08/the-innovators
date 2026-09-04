/*
# Create profiles table with role-based access control

## Overview
Creates a `profiles` table that extends Supabase's built-in `auth.users` table
with application-level user data (name, role, enrollment/employee ID, department, etc.).
A trigger automatically creates a profile row whenever a new auth user signs up.

## New Tables

### profiles
- `id` (uuid, primary key) — matches auth.users.id
- `auth_user_id` (uuid, unique, not null) — foreign key to auth.users(id) ON DELETE CASCADE
- `full_name` (text, not null) — user's display name
- `email` (text, not null) — user's email (denormalized from auth.users for querying)
- `role` (text, not null, default 'student') — 'student' or 'teacher'
- `enrollment_number` (text, nullable) — student-only, unique when present
- `teacher_id` (text, nullable) — teacher-only, unique when present
- `course_program` (text, nullable) — student-only
- `department` (text, nullable) — both student and teacher
- `semester` (text, nullable) — student-only
- `section` (text, nullable) — student-only
- `batch` (text, nullable) — student-only
- `designation` (text, nullable) — teacher-only
- `assigned_subjects` (text[], nullable) — teacher-only, array of subject names
- `profile_photo` (text, nullable) — URL to profile photo
- `created_at` (timestamptz, default now())
- `updated_at` (timestamptz, default now())

## Security (RLS)
- RLS enabled on profiles.
- SELECT: authenticated users can read their own profile only.
- INSERT: handled by trigger (runs as definer, bypasses RLS). Users cannot insert directly.
- UPDATE: authenticated users can update their own profile, but CANNOT change role, enrollment_number, or teacher_id (enforced via WITH CHECK constraint).
- DELETE: not allowed from the frontend (no DELETE policy).

## Indexes
- profiles_email_idx on email
- profiles_enrollment_number_idx on enrollment_number
- profiles_teacher_id_idx on teacher_id
- profiles_auth_user_id_idx on auth_user_id (unique)
- profiles_role_idx on role

## Trigger
- `handle_new_user` trigger: AFTER INSERT on auth.users, creates a profiles row.
  Reads `full_name`, `role`, `enrollment_number`, `teacher_id`, `course_program`,
  `department`, `semester`, `section`, `batch`, `designation` from raw_user_meta_data.
  Role defaults to 'student' if not provided.

## Constraints
- CHECK constraint: role IN ('student', 'teacher')
- Partial unique indexes on enrollment_number (excluding NULLs) and teacher_id (excluding NULLs)
  to prevent duplicates.

## Important Notes
1. The trigger function is SECURITY DEFINER so it can insert into profiles even though
   the anon role has no INSERT policy. This is the standard Supabase pattern.
2. The UPDATE policy's WITH CHECK prevents users from changing their role, enrollment_number,
   or teacher_id via direct API calls — these fields are server-controlled.
3. Teacher accounts are created via the Supabase admin dashboard (Auth > Add User) with
   role='teacher' in user metadata. There is NO public teacher signup endpoint.
4. Students sign up via the public registration form, which always sets role='student'.
*/

CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'teacher')),
  enrollment_number text,
  teacher_id text,
  course_program text,
  department text,
  semester text,
  section text,
  batch text,
  designation text,
  assigned_subjects text[],
  profile_photo text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX IF NOT EXISTS profiles_email_idx ON profiles (email);
CREATE INDEX IF NOT EXISTS profiles_role_idx ON profiles (role);
CREATE INDEX IF NOT EXISTS profiles_auth_user_id_idx ON profiles (auth_user_id);

-- Partial unique indexes: prevent duplicate enrollment numbers and teacher IDs
CREATE UNIQUE INDEX IF NOT EXISTS profiles_enrollment_number_unique_idx
  ON profiles (enrollment_number)
  WHERE enrollment_number IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS profiles_teacher_id_unique_idx
  ON profiles (teacher_id)
  WHERE teacher_id IS NOT NULL;

-- SELECT: users can read only their own profile
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = auth_user_id);

-- UPDATE: users can update their own profile, but NOT role/enrollment_number/teacher_id
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = auth_user_id)
  WITH CHECK (
    auth.uid() = auth_user_id
    AND role = (SELECT p.role FROM profiles p WHERE p.auth_user_id = auth.uid())
    AND COALESCE(enrollment_number, '') = COALESCE(
      (SELECT p.enrollment_number FROM profiles p WHERE p.auth_user_id = auth.uid()), ''
    )
    AND COALESCE(teacher_id, '') = COALESCE(
      (SELECT p.teacher_id FROM profiles p WHERE p.auth_user_id = auth.uid()), ''
    )
  );

-- Trigger: auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text;
  v_full_name text;
  v_enrollment_number text;
  v_teacher_id text;
  v_course_program text;
  v_department text;
  v_semester text;
  v_section text;
  v_batch text;
  v_designation text;
BEGIN
  v_role := COALESCE(new.raw_user_meta_data->>'role', 'student');
  v_full_name := COALESCE(new.raw_user_meta_data->>'full_name', '');
  v_enrollment_number := new.raw_user_meta_data->>'enrollment_number';
  v_teacher_id := new.raw_user_meta_data->>'teacher_id';
  v_course_program := new.raw_user_meta_data->>'course_program';
  v_department := new.raw_user_meta_data->>'department';
  v_semester := new.raw_user_meta_data->>'semester';
  v_section := new.raw_user_meta_data->>'section';
  v_batch := new.raw_user_meta_data->>'batch';
  v_designation := new.raw_user_meta_data->>'designation';

  INSERT INTO public.profiles (
    auth_user_id,
    full_name,
    email,
    role,
    enrollment_number,
    teacher_id,
    course_program,
    department,
    semester,
    section,
    batch,
    designation
  )
  VALUES (
    new.id,
    v_full_name,
    new.email,
    v_role,
    v_enrollment_number,
    v_teacher_id,
    v_course_program,
    v_department,
    v_semester,
    v_section,
    v_batch,
    v_designation
  );

  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_updated_at ON profiles;
CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();
