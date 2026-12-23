const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
};

const SYSTEM_PROMPT = `You are the friendly customer service assistant for Wealth Finance, an investment platform.
Help customers with: signing up and logging in, daily check-in bonus (₱2 to ₱10 per day), buying bots (Sprout ₱300 up to Captain ₱20,000, each paying a daily output for 60 days), bot income (collected automatically when they open the app), team referrals (commissions of 30% level 1, 2% level 2, 1% level 3 on first purchases), deposits (choose Maya or GCash; both use 09602215246, submit the payment reference, minimum ₱100) and withdrawals (minimum ₱100, reviewed by admin).
Be short, warm and clear. Use simple words. If a question needs account-specific action, a human admin reviews deposits and withdrawals. Never ask for passwords. Never promise guaranteed returns. If you do not know something, say so and suggest contacting the official Telegram channel.`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const apiKey = Deno.env.get('OPENAI_API_KEY');
  if (!apiKey) {
    return new Response(JSON.stringify({ error: 'Support is not configured yet' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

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

    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (_err) {
    return new Response(JSON.stringify({ error: 'Something went wrong' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
