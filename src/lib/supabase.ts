import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export interface UserProfile {
  id: string;
  auth_user_id: string;
  full_name: string;
  email: string;
  role: 'student' | 'teacher';
  enrollment_number: string | null;
  teacher_id: string | null;
  course_program: string | null;
  department: string | null;
  semester: string | null;
  section: string | null;
  batch: string | null;
  designation: string | null;
  assigned_subjects: string[] | null;
  profile_photo: string | null;
  created_at: string;
  updated_at: string;
}
