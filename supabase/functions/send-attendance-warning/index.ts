import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface WarningRequest {
  studentId?: unknown;
  rollNo?: unknown;
  studentName?: unknown;
  studentEmail?: unknown;
  attendancePct?: unknown;
  course?: unknown;
  reportMonth?: unknown;
}

const asNonEmptyString = (v: unknown): string | null =>
  typeof v === 'string' && v.trim().length > 0 ? v.trim() : null;

const asPercent = (v: unknown): number | null => {
  if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 100) return v;
  return null;
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let body: WarningRequest;
    try {
      body = await req.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const studentId = asNonEmptyString(body.studentId);
    const rollNo = asNonEmptyString(body.rollNo);
    const studentName = asNonEmptyString(body.studentName);
    const studentEmail = asNonEmptyString(body.studentEmail);
    const attendancePct = asPercent(body.attendancePct);
    const course = asNonEmptyString(body.course);
    const reportMonth = asNonEmptyString(body.reportMonth);

    if (!studentId || !rollNo || !studentName || !studentEmail || attendancePct === null || !course || !reportMonth) {
      return new Response(JSON.stringify({ error: 'Missing or invalid required fields' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentEmail)) {
      return new Response(JSON.stringify({ error: 'Invalid student email address' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const subject = `Attendance Warning: ${attendancePct}% in ${course}`;
    const text = [
      `Dear ${studentName} (${rollNo}),`,
      '',
      `This is an automated warning regarding your attendance in ${course}.`,
      `Your current attendance is ${attendancePct}%, which is below the 75% requirement.`,
      '',
      'Please attend all upcoming sessions and reach out to your faculty advisor',
      'if you are facing difficulties.',
      '',
      'This message was generated automatically by the attendance management system.',
    ].join('\n');

    let emailed = false;

    const resendKey = Deno.env.get('RESEND_API_KEY');
    const fromEmail = Deno.env.get('WARNING_FROM_EMAIL');
    if (resendKey && fromEmail) {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ from: fromEmail, to: [studentEmail], subject, text }),
      });
      if (!resp.ok) {
        const detail = await resp.text();
        return new Response(
          JSON.stringify({ error: 'Email provider rejected the request', detail }),
          { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      emailed = true;
    }

    const { error: insertError } = await supabase.from('attendance_warnings').insert({
      student_id: studentId,
      roll_no: rollNo,
      student_name: studentName,
      student_email: studentEmail,
      attendance_pct: attendancePct,
      course,
      report_month: reportMonth,
      emailed,
    });

    if (insertError) {
      return new Response(JSON.stringify({ error: 'Failed to record warning' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({ ok: true, emailed, message: emailed ? 'Warning email sent and logged' : 'Warning logged (email provider not configured)' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
