import { storage } from './storage.js';

const APP_URL = window.location.origin;
export const TRAKT_REDIRECT_URI = `${APP_URL}/auth/trakt-callback`;
export const MAL_REDIRECT_URI = `${APP_URL}/auth/mal-callback`;

function generateCodeVerifier() {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return btoa(String.fromCharCode(...array))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

async function generateCodeChallenge(verifier) {
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return btoa(String.fromCharCode(...new Uint8Array(digest)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function generateState() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export const oauth = {
  initTraktAuth() {
    const clientId = storage.getTraktClientId();
    if (!clientId) throw new Error('Trakt client_id not configured');
    const state = generateState();
    sessionStorage.setItem('trakt_oauth_state', state);
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: clientId,
      redirect_uri: TRAKT_REDIRECT_URI,
      state,
    });
    window.location.href = `https://trakt.tv/oauth/authorize?${params.toString()}`;
  },

  async handleTraktCallback(code, state) {
    const savedState = sessionStorage.getItem('trakt_oauth_state');
    sessionStorage.removeItem('trakt_oauth_state');
    if (state !== savedState) throw new Error('OAuth state mismatch');
    const clientId = storage.getTraktClientId();
    const clientSecret = storage.getTraktClientSecret();
    const res = await fetch('/api/trakt-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: TRAKT_REDIRECT_URI, grant_type: 'authorization_code' }),
    });
    if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.error || `Trakt token exchange failed: ${res.status}`); }
    const tokens = await res.json();
    storage.setTraktTokens(tokens.access_token, tokens.refresh_token);
    return tokens;
  },

  async initMalAuth() {
    const clientId = storage.getMalClientId();
    if (!clientId) throw new Error('MAL client_id not configured');
    const verifier = generateCodeVerifier();
    const challenge = await generateCodeChallenge(verifier);
    const state = generateState();
    sessionStorage.setItem('mal_code_verifier', verifier);
    sessionStorage.setItem('mal_oauth_state', state);
    const params = new URLSearchParams({ response_type: 'code', client_id: clientId, redirect_uri: MAL_REDIRECT_URI, state, code_challenge: challenge, code_challenge_method: 'S256' });
    window.location.href = `https://myanimelist.net/v1/oauth2/authorize?${params.toString()}`;
  },

  async handleMalCallback(code, state) {
    const savedState = sessionStorage.getItem('mal_oauth_state');
    const verifier = sessionStorage.getItem('mal_code_verifier');
    sessionStorage.removeItem('mal_oauth_state');
    sessionStorage.removeItem('mal_code_verifier');
    if (state !== savedState) throw new Error('OAuth state mismatch');
    const clientId = storage.getMalClientId();
    const clientSecret = storage.getMalClientSecret();
    const res = await fetch('/api/mal-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: MAL_REDIRECT_URI, code_verifier: verifier, grant_type: 'authorization_code' }),
    });
    if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.error || `MAL token exchange failed: ${res.status}`); }
    const tokens = await res.json();
    storage.setMalTokens(tokens.access_token, tokens.refresh_token);
    return tokens;
  },
};
