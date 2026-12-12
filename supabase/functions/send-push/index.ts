import { createClient } from 'npm:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  if (req.headers.get('x-webhook-secret') !== Deno.env.get('WEBHOOK_SECRET')) {
    return new Response('Unauthorized', { status: 401 });
  }

  const { record } = await req.json();
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  const { data: profile } = await supabase
    .from('profiles')
    .select('expo_push_token, display_name')
    .eq('id', record.user_id)
    .single();

  const token = profile?.expo_push_token;
  if (!token) return new Response('no token for this user', { status: 200 });

  const name = profile.display_name ? `, ${profile.display_name}` : '';
  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      to: token,
      title: 'Workout saved 💪',
      body: `Nice work${name}! ${record.exercise} is logged.`,
      sound: 'default',
      channelId: 'default',
      data: { screen: 'Workout' },
    }),
  });

  const result = await res.json();
  const ticket = Array.isArray(result.data) ? result.data[0] : result.data;

  // token is dead (app uninstalled etc.): remove it
  if (ticket?.details?.error === 'DeviceNotRegistered') {
    await supabase.from('profiles').update({ expo_push_token: null }).eq('id', record.user_id);
  }

  console.log(JSON.stringify(result));
  return new Response(JSON.stringify(result), { status: 200 });
});
