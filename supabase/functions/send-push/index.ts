import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  try {
    if (req.headers.get('x-webhook-secret') !== Deno.env.get('WEBHOOK_SECRET')) {
      return new Response('Unauthorized', { status: 401 });
    }

    const body = await req.json();
    const record = body.record;
    if (!record?.user_id) return new Response('missing record.user_id', { status: 400 });

    const url = Deno.env.get('SUPABASE_URL');
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) return new Response('missing SUPABASE_URL or SERVICE_ROLE_KEY', { status: 500 });

    const supabase = createClient(url, key);
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('expo_push_token, display_name')
      .eq('id', record.user_id)
      .maybeSingle();

    if (error) return new Response('db error: ' + error.message, { status: 500 });
    const token = profile?.expo_push_token;
    if (!token) return new Response('no token for this user', { status: 200 });

    const name = profile.display_name ? `, ${profile.display_name}` : '';
    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        to: token,
        title: 'Workout saved 💪',
        body: `Nice work${name}! ${record.exercise ?? 'Workout'} is logged.`,
        sound: 'default',
        channelId: 'default',
      }),
    });

    const text = await res.text();
    console.log('expo response:', res.status, text);

    try {
      const ticket = JSON.parse(text)?.data;
      const t = Array.isArray(ticket) ? ticket[0] : ticket;
      if (t?.details?.error === 'DeviceNotRegistered') {
        await supabase.from('profiles').update({ expo_push_token: null }).eq('id', record.user_id);
      }
    } catch {}

    return new Response(text, { status: res.status });
  } catch (e) {
    console.error('send-push crashed:', e);
    return new Response('function error: ' + String(e), { status: 500 });
  }
});
