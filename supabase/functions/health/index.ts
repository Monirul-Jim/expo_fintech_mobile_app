// Supabase Edge Function: keep-alive health check.
// Deployed as a public endpoint that UptimeRobot pings on a schedule so the
// project registers real API + Auth-service activity and the free tier
// never crosses its 7-day inactivity pause threshold.
import { createClient } from 'jsr:@supabase/supabase-js@2';

Deno.serve(async () => {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  const startedAt = Date.now();
  const { error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1 });

  const body = {
    status: error ? 'error' : 'ok',
    checkedAt: new Date().toISOString(),
    latencyMs: Date.now() - startedAt,
    ...(error ? { error: error.message } : {}),
  };

  return new Response(JSON.stringify(body), {
    status: error ? 500 : 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
