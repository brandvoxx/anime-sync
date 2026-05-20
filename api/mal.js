export default async function handler(req, res) {
  const { path } = req.query;
  const accessToken = req.headers['x-mal-token'];

  if (!accessToken) {
    return res.status(401).json({ error: 'Missing MAL access token' });
  }

  const malPath = Array.isArray(path) ? path.join('/') : path;
  const query = { ...req.query };
  delete query.path;

  const queryString = new URLSearchParams(query).toString();
  const url = `https://api.myanimelist.net/v2/${malPath}${queryString ? '?' + queryString : ''}`;

  try {
    const response = await fetch(url, {
      method: req.method,
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: req.method !== 'GET' && req.method !== 'HEAD' ? JSON.stringify(req.body) : undefined,
    });

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: 'MAL API proxy failed', details: err.message });
  }
}
