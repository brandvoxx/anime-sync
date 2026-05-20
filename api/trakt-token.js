export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { code, client_id, client_secret, redirect_uri, grant_type, refresh_token } = req.body;

  if (!client_id || !client_secret) {
    return res.status(400).json({ error: 'Missing client_id or client_secret' });
  }

  const body = {
    client_id,
    client_secret,
    redirect_uri,
    grant_type: grant_type || 'authorization_code',
  };

  if (grant_type === 'refresh_token') {
    body.refresh_token = refresh_token;
  } else {
    body.code = code;
  }

  try {
    const response = await fetch('https://api.trakt.tv/oauth/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'trakt-api-version': '2',
        'trakt-api-key': client_id,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: 'Token exchange failed', details: err.message });
  }
}
