import { storage } from './storage.js';

async function malFetch(path, options = {}) {
  const token = storage.getMalAccessToken();
  const query = options.query ? '?' + new URLSearchParams(options.query).toString() : '';
  const res = await fetch(`/api/mal/${path}${query}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', 'x-mal-token': token, ...options.headers },
  });
  if (!res.ok) throw new Error(`MAL API error: ${res.status} ${path}`);
  return res.json();
}

export const mal = {
  async getUserAnimeList(status = null) {
    const fields = 'id,title,alternative_titles,num_episodes,my_list_status{status,num_episodes_watched,score,updated_at}';
    const query = { fields, limit: 1000, nsfw: true };
    if (status) query.status = status;
    const results = [];
    let page = await malFetch('users/@me/animelist', { query });
    results.push(...(page.data || []));
    while (page.paging?.next) {
      const next = new URL(page.paging.next);
      page = await malFetch(next.pathname.replace('/v2/', ''), { query: Object.fromEntries(next.searchParams) });
      results.push(...(page.data || []));
    }
    return results;
  },
  async getUserProfile() { return malFetch('users/@me'); },
  async updateAnimeStatus(animeId, { status, num_watched_episodes, score }) {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (num_watched_episodes !== undefined) params.append('num_watched_episodes', num_watched_episodes);
    if (score !== undefined) params.append('score', score);
    const res = await fetch(`/api/mal/anime/${animeId}/my_list_status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'x-mal-token': storage.getMalAccessToken() },
      body: params.toString(),
    });
    if (!res.ok) throw new Error(`MAL update failed: ${res.status}`);
    return res.json();
  },
  async searchAnime(title) { return malFetch('anime', { query: { q: title, fields: 'id,title,alternative_titles', limit: 5 } }); },
};
