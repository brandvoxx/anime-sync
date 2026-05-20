export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-mal-token');
    return res.status(200).end();
  }

  const accessToken = req.headers['x-mal-token'];
  if (!accessToken) {
    return res.status(401).json({ error: 'Missing MAL access token' });
  }

  const { path, ...queryParams } = req.query;
  const malPath = Array.isArray(path) ? path.join('/') : (path || '');
  const queryString = new URLSearchParams(queryParams).toString();
  const url = `https://api.myanimelist.net/v2/${malPath}${queryString ? '?' + queryString : ''}`;

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch {} }

  try {
    const response = await fetch(url, {
      method: req.method,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: req.method !== 'GET' && req.method !== 'HEAD' && body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json();
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: 'MAL API proxy failed', details: err.message });
  }
}
