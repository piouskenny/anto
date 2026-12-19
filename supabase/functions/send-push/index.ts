import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const VAPID_PUBLIC_KEY =
  Deno.env.get('VAPID_PUBLIC_KEY') ||
  'BJ7HKimY8GnM7BZZnB3h7HHU4pCrgZhy7J1KKzMiEipVjub5BkZVd5uRK8Gm4uGeO1DDj5wwMpNR_P1Gm0qAmRY';

const EXPECTED_PUBLISHABLE_KEY =
  Deno.env.get('OUR_SPACE_PUBLISHABLE_KEY') ||
  'sb_publishable_0MR_rzlVEIcwvd8Vl2QoCg_miknRFJh';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const apikey = req.headers.get('apikey') || '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') || '';
  if (apikey !== EXPECTED_PUBLISHABLE_KEY && (!anonKey || apikey !== anonKey)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const vapidPrivateKey = Deno.env.get('VAPID_PRIVATE_KEY');
  if (!vapidPrivateKey) {
    return new Response(
      JSON.stringify({ ok: false, reason: 'VAPID_PRIVATE_KEY secret is not configured yet' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }

  const secretKeys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}');
  const serviceKey = secretKeys['default'] || Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey);

  try {
    const { recipientId, title, body, url } = await req.json();
    if (!recipientId || !title) {
      return new Response(JSON.stringify({ error: 'Missing recipientId or title' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    webpush.setVapidDetails(
      'mailto:ourspace@example.com',
      VAPID_PUBLIC_KEY,
      vapidPrivateKey
    );

    const { data: subs, error } = await supabase
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('profile_id', recipientId);

    if (error) throw error;
    if (!subs?.length) {
      return new Response(JSON.stringify({ ok: true, sent: 0 }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let sent = 0;
    const expiredIds: string[] = [];

    await Promise.all(
      subs.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            JSON.stringify({ title, body: body || '', url: url || '/' })
          );
          sent += 1;
        } catch (err: unknown) {
          const statusCode = (err as { statusCode?: number })?.statusCode;
          if (statusCode === 404 || statusCode === 410) {
            expiredIds.push(sub.id);
          }
        }
      })
    );

    if (expiredIds.length > 0) {
      await supabase.from('push_subscriptions').delete().in('id', expiredIds);
    }

    return new Response(JSON.stringify({ ok: true, sent, pruned: expiredIds.length }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
