export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { code, client_id, client_secret, redirect_uri, code_verifier, grant_type, refresh_token } = req.body;

  if (!client_id) {
    return res.status(400).json({ error: 'Missing client_id' });
  }

  const params = new URLSearchParams();
  params.append('client_id', client_id);
  params.append('grant_type', grant_type || 'authorization_code');

  if (client_secret) params.append('client_secret', client_secret);

  if (grant_type === 'refresh_token') {
    params.append('refresh_token', refresh_token);
  } else {
    params.append('code', code);
    params.append('redirect_uri', redirect_uri);
    if (code_verifier) params.append('code_verifier', code_verifier);
  }

  try {
    const response = await fetch('https://myanimelist.net/v1/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: 'MAL token exchange failed', details: err.message });
  }
}
