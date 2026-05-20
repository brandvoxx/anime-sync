import { storage } from './storage.js';
const IDS_MOE_BASE = 'https://ids.moe/api';
const cache = new Map();

export const mapping = {
  async traktToMal(traktSlug) {
    const cacheKey = `trakt:${traktSlug}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);
    const key = storage.getIdsMoeKey();
    if (!key) return null;
    try {
      const res = await fetch(`${IDS_MOE_BASE}/mappings?trakt=${encodeURIComponent(traktSlug)}`, { headers: { 'X-API-Key': key } });
      if (!res.ok) return null;
      const data = await res.json();
      const malId = data?.mal ?? null;
      cache.set(cacheKey, malId);
      return malId;
    } catch { return null; }
  },
  async malToTrakt(malId) {
    const cacheKey = `mal:${malId}`;
    if (cache.has(cacheKey)) return cache.get(cacheKey);
    const key = storage.getIdsMoeKey();
    if (!key) return null;
    try {
      const res = await fetch(`${IDS_MOE_BASE}/mappings?mal=${malId}`, { headers: { 'X-API-Key': key } });
      if (!res.ok) return null;
      const data = await res.json();
      const traktSlug = data?.trakt ?? null;
      cache.set(cacheKey, traktSlug);
      return traktSlug;
    } catch { return null; }
  },
  titleMatch(a, b) {
    const n = s => s.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
    return n(a) === n(b);
  },
  clearCache() { cache.clear(); },
};
