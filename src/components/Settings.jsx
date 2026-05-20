import { useState, useEffect } from 'react';
import { storage } from '../services/storage.js';
import { oauth, TRAKT_REDIRECT_URI, MAL_REDIRECT_URI } from '../services/oauth.js';

export default function Settings({ onConnectionChange }) {
  const [form, setForm] = useState({ traktClientId: '', traktClientSecret: '', malClientId: '', malClientSecret: '', idsMoeKey: '' });
  const [saved, setSaved] = useState(false);
  const [traktConnected, setTraktConnected] = useState(false);
  const [malConnected, setMalConnected] = useState(false);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    setForm({ traktClientId: storage.getTraktClientId() || '', traktClientSecret: storage.getTraktClientSecret() || '', malClientId: storage.getMalClientId() || '', malClientSecret: storage.getMalClientSecret() || '', idsMoeKey: storage.getIdsMoeKey() || '' });
    setTraktConnected(storage.isTraktConnected());
    setMalConnected(storage.isMalConnected());
  }, []);

  const handleSave = () => {
    if (form.traktClientId) storage.setTraktClientId(form.traktClientId.trim());
    if (form.traktClientSecret) storage.setTraktClientSecret(form.traktClientSecret.trim());
    if (form.malClientId) storage.setMalClientId(form.malClientId.trim());
    if (form.malClientSecret) storage.setMalClientSecret(form.malClientSecret.trim());
    if (form.idsMoeKey) storage.setIdsMoeKey(form.idsMoeKey.trim());
    setSaved(true); setTimeout(() => setSaved(false), 2500); onConnectionChange?.();
  };

  const copy = async (text, label) => { await navigator.clipboard.writeText(text); setCopied(label); setTimeout(() => setCopied(''), 2000); };
  const disconnectTrakt = () => { storage.clearTraktTokens(); setTraktConnected(false); onConnectionChange?.(); };
  const disconnectMal = () => { storage.clearMalTokens(); setMalConnected(false); onConnectionChange?.(); };
  const appConfigured = !!(form.traktClientId && form.traktClientSecret && form.malClientId);

  return (
    <div className="settings-page">
      <h1 className="page-title">Settings</h1>
      <section className="card">
        <h2 className="section-title">Redirect URIs</h2>
        <p className="section-desc">Copy these into your API app registrations.</p>
        <div className="uri-row"><label>Trakt Redirect URI</label><div className="uri-field"><code>{TRAKT_REDIRECT_URI}</code><button className="copy-btn" onClick={() => copy(TRAKT_REDIRECT_URI, 'trakt-uri')}>{copied === 'trakt-uri' ? '✓' : 'Copy'}</button></div></div>
        <div className="uri-row"><label>MAL Redirect URI</label><div className="uri-field"><code>{MAL_REDIRECT_URI}</code><button className="copy-btn" onClick={() => copy(MAL_REDIRECT_URI, 'mal-uri')}>{copied === 'mal-uri' ? '✓' : 'Copy'}</button></div></div>
        <div className="uri-row"><label>Trakt CORS Origin</label><div className="uri-field"><code>{window.location.origin}</code><button className="copy-btn" onClick={() => copy(window.location.origin, 'cors')}>{copied === 'cors' ? '✓' : 'Copy'}</button></div></div>
      </section>
      <section className="card">
        <h2 className="section-title">Trakt API Keys <span className={`badge ${form.traktClientId && form.traktClientSecret ? 'badge-ok' : 'badge-missing'}`}>{form.traktClientId && form.traktClientSecret ? 'Configured' : 'Not configured'}</span></h2>
        <p className="section-desc">Register at <a href="https://trakt.tv/oauth/applications" target="_blank" rel="noreferrer">trakt.tv/oauth/applications</a></p>
        <div className="field"><label>Client ID</label><input type="text" placeholder="Trakt client ID" value={form.traktClientId} onChange={e => setForm({ ...form, traktClientId: e.target.value })} /></div>
        <div className="field"><label>Client Secret</label><input type="password" placeholder="Trakt client secret" value={form.traktClientSecret} onChange={e => setForm({ ...form, traktClientSecret: e.target.value })} /></div>
      </section>
      <section className="card">
        <h2 className="section-title">MyAnimeList API Keys <span className={`badge ${form.malClientId ? 'badge-ok' : 'badge-missing'}`}>{form.malClientId ? 'Configured' : 'Not configured'}</span></h2>
        <p className="section-desc">Register at <a href="https://myanimelist.net/apiconfig" target="_blank" rel="noreferrer">myanimelist.net/apiconfig</a></p>
        <div className="field"><label>Client ID</label><input type="text" placeholder="MAL client ID" value={form.malClientId} onChange={e => setForm({ ...form, malClientId: e.target.value })} /></div>
        <div className="field"><label>Client Secret</label><input type="password" placeholder="MAL client secret (optional)" value={form.malClientSecret} onChange={e => setForm({ ...form, malClientSecret: e.target.value })} /></div>
      </section>
      <section className="card">
        <h2 className="section-title">ids.moe API Key <span className={`badge ${form.idsMoeKey ? 'badge-ok' : 'badge-missing'}`}>{form.idsMoeKey ? 'Configured' : 'Not configured'}</span></h2>
        <p className="section-desc">Required for accurate ID mapping. Get it at <a href="https://ids.moe" target="_blank" rel="noreferrer">ids.moe</a></p>
        <div className="field"><label>API Key</label><input type="password" placeholder="ids.moe API key" value={form.idsMoeKey} onChange={e => setForm({ ...form, idsMoeKey: e.target.value })} /></div>
      </section>
      <div className="actions-row">
        <button className="btn btn-primary" onClick={handleSave}>{saved ? '✓ Saved' : 'Save API Keys'}</button>
        <button className="btn btn-danger" onClick={() => { storage.clearAll(); setForm({ traktClientId:'',traktClientSecret:'',malClientId:'',malClientSecret:'',idsMoeKey:'' }); onConnectionChange?.(); }}>Clear All</button>
      </div>
      <section className="card">
        <h2 className="section-title">Account Connections</h2>
        <div className="connections-grid">
          <div className="connection-card">
            <div className="connection-header"><span className="connection-name">Trakt</span><span className={`badge ${traktConnected ? 'badge-ok' : 'badge-missing'}`}>{traktConnected ? 'Connected' : 'Not connected'}</span></div>
            {traktConnected ? <button className="btn btn-outline" onClick={disconnectTrakt}>Disconnect</button> : <button className="btn btn-trakt" disabled={!appConfigured} onClick={() => oauth.initTraktAuth()}>Connect Trakt</button>}
          </div>
          <div className="connection-card">
            <div className="connection-header"><span className="connection-name">MyAnimeList</span><span className={`badge ${malConnected ? 'badge-ok' : 'badge-missing'}`}>{malConnected ? 'Connected' : 'Not connected'}</span></div>
            {malConnected ? <button className="btn btn-outline" onClick={disconnectMal}>Disconnect</button> : <button className="btn btn-mal" disabled={!form.malClientId} onClick={() => oauth.initMalAuth()}>Connect MAL</button>}
          </div>
        </div>
        {!appConfigured && <p className="hint">Save your API keys before connecting.</p>}
      </section>
    </div>
  );
}
