const KEYS = {
  TRAKT_CLIENT_ID: 'as_trakt_cid',
  TRAKT_CLIENT_SECRET: 'as_trakt_cs',
  TRAKT_ACCESS_TOKEN: 'as_trakt_at',
  TRAKT_REFRESH_TOKEN: 'as_trakt_rt',
  MAL_CLIENT_ID: 'as_mal_cid',
  MAL_CLIENT_SECRET: 'as_mal_cs',
  MAL_ACCESS_TOKEN: 'as_mal_at',
  MAL_REFRESH_TOKEN: 'as_mal_rt',
  IDS_MOE_KEY: 'as_ids_key',
};

const encode = (val) => btoa(val);
const decode = (val) => atob(val);

export const storage = {
  set(key, value) { localStorage.setItem(key, encode(value)); },
  get(key) {
    const val = localStorage.getItem(key);
    if (!val) return null;
    try { return decode(val); } catch { return null; }
  },
  remove(key) { localStorage.removeItem(key); },
  clearAll() { Object.values(KEYS).forEach(k => localStorage.removeItem(k)); },
  setTraktClientId(v) { this.set(KEYS.TRAKT_CLIENT_ID, v); },
  getTraktClientId() { return this.get(KEYS.TRAKT_CLIENT_ID); },
  setTraktClientSecret(v) { this.set(KEYS.TRAKT_CLIENT_SECRET, v); },
  getTraktClientSecret() { return this.get(KEYS.TRAKT_CLIENT_SECRET); },
  setMalClientId(v) { this.set(KEYS.MAL_CLIENT_ID, v); },
  getMalClientId() { return this.get(KEYS.MAL_CLIENT_ID); },
  setMalClientSecret(v) { this.set(KEYS.MAL_CLIENT_SECRET, v); },
  getMalClientSecret() { return this.get(KEYS.MAL_CLIENT_SECRET); },
  setIdsMoeKey(v) { this.set(KEYS.IDS_MOE_KEY, v); },
  getIdsMoeKey() { return this.get(KEYS.IDS_MOE_KEY); },
  setTraktTokens(access, refresh) {
    this.set(KEYS.TRAKT_ACCESS_TOKEN, access);
    if (refresh) this.set(KEYS.TRAKT_REFRESH_TOKEN, refresh);
  },
  getTraktAccessToken() { return this.get(KEYS.TRAKT_ACCESS_TOKEN); },
  getTraktRefreshToken() { return this.get(KEYS.TRAKT_REFRESH_TOKEN); },
  clearTraktTokens() { this.remove(KEYS.TRAKT_ACCESS_TOKEN); this.remove(KEYS.TRAKT_REFRESH_TOKEN); },
  setMalTokens(access, refresh) {
    this.set(KEYS.MAL_ACCESS_TOKEN, access);
    if (refresh) this.set(KEYS.MAL_REFRESH_TOKEN, refresh);
  },
  getMalAccessToken() { return this.get(KEYS.MAL_ACCESS_TOKEN); },
  getMalRefreshToken() { return this.get(KEYS.MAL_REFRESH_TOKEN); },
  clearMalTokens() { this.remove(KEYS.MAL_ACCESS_TOKEN); this.remove(KEYS.MAL_REFRESH_TOKEN); },
  isConfigured() { return !!(this.getTraktClientId() && this.getTraktClientSecret() && this.getMalClientId()); },
  isTraktConnected() { return !!this.getTraktAccessToken(); },
  isMalConnected() { return !!this.getMalAccessToken(); },
};
