import { requireAuthenticatedUser } from '../_shared/auth.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
};

const SYSTEM_PROMPT = `You are the customer support assistant for Wealth Finance.
New customer registration, deposits, bot purchases, referral rewards, and promotional bonuses are paused. Do not provide payment details or invite people to send money. Explain that existing customers can submit withdrawal requests through their account; never promise a processing time or outcome. Do not describe bot output as guaranteed income or returns. Never ask for passwords or sensitive payment credentials. For account-specific help, direct the customer to the support team.`;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const authError = await requireAuthenticatedUser(req);
  if (authError) {
    return json(await authError.json(), authError.status);
  }

  const apiKey = Deno.env.get('OPENAI_API_KEY');
  if (!apiKey) return json({ error: 'Support is not configured yet' }, 500);

  try {
    const body = await req.json();
    const history = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history
        .filter((m: { role?: string; content?: unknown }) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
        .map((m: { role: string; content: string }) => ({ role: m.role, content: m.content.slice(0, 2000) })),
    ];

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'gpt-4o-mini', messages, max_tokens: 400 }),
    });
    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content ?? 'Sorry, I could not answer that. Please try again.';
    return json({ reply });
  } catch (_err) {
    return json({ error: 'Something went wrong' }, 500);
  }
});
