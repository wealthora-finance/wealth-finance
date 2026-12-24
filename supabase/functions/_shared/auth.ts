const jsonHeaders = { 'Content-Type': 'application/json' };

export async function requireAuthenticatedUser(request: Request): Promise<Response | null> {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const authorization = request.headers.get('Authorization');

  if (!supabaseUrl || !anonKey) {
    return new Response(JSON.stringify({ error: 'Authentication is not configured' }), {
      status: 500,
      headers: jsonHeaders,
    });
  }
  if (!authorization) {
    return new Response(JSON.stringify({ error: 'Authentication required' }), {
      status: 401,
      headers: jsonHeaders,
    });
  }

  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: authorization },
  });
  if (!response.ok) {
    return new Response(JSON.stringify({ error: 'Authentication required' }), {
      status: 401,
      headers: jsonHeaders,
    });
  }
  return null;
}
