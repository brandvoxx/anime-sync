import { storage } from './storage.js';
const BASE = 'https://api.trakt.tv';

async function traktFetch(path, options = {}) {
  const token = storage.getTraktAccessToken();
  const clientId = storage.getTraktClientId();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', 'trakt-api-version': '2', 'trakt-api-key': clientId, ...(token ? { 'Authorization': `Bearer ${token}` } : {}), ...options.headers },
  });
  if (!res.ok) throw new Error(`Trakt API error: ${res.status} ${path}`);
  return res.json();
}

export const trakt = {
  async getWatchedAnime() { return traktFetch('/sync/watched/shows'); },
  async getWatchlistAnime() { return traktFetch('/sync/watchlist/shows'); },
  async getUserProfile() { return traktFetch('/users/me'); },
  async addToWatchlist(shows) { return traktFetch('/sync/watchlist', { method: 'POST', body: JSON.stringify({ shows }) }); },
  async markWatched(shows) { return traktFetch('/sync/history', { method: 'POST', body: JSON.stringify({ shows }) }); },
  async searchByTitle(title) { return traktFetch(`/search/show?query=${encodeURIComponent(title)}&extended=full`); },
};
