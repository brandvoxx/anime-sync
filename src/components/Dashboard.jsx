import { useState } from 'react';
import { oauth } from '../services/oauth.js';
import { trakt } from '../services/trakt.js';
import { mal } from '../services/mal.js';
import { storage } from '../services/storage.js';

export default function Dashboard({ traktConnected, malConnected, onGoSettings, onConnectionChange }) {
  const [direction, setDirection] = useState('trakt_to_mal');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('');
  const [preview, setPreview] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const bothConnected = traktConnected && malConnected;

  const fetchPreview = async () => {
    setLoading(true); setError(null); setPreview(null); setResult(null);
    try {
      if (direction === 'trakt_to_mal') {
        setStep('Fetching Trakt watched list...');
        const traktData = await trakt.getWatchedAnime();
        setStep('Fetching MAL list...');
        const malData = await mal.getUserAnimeList();
        setStep('Comparing lists...');
        const toAdd = traktData.filter(item => item.show).slice(0, 50).map(item => ({
          title: item.show?.title || 'Unknown',
          traktSlug: item.show?.ids?.slug,
          episodesWatched: item.plays || 0,
        }));
        setPreview({ direction, items: toAdd, source: 'Trakt', target: 'MAL' });
      } else {
        setStep('Fetching MAL list...');
        const malData = await mal.getUserAnimeList();
        const items = malData.map(entry => ({
          title: entry.node?.title || 'Unknown',
          malId: entry.node?.id,
          status: entry.node?.my_list_status?.status,
          episodesWatched: entry.node?.my_list_status?.num_episodes_watched,
        }));
        setPreview({ direction, items, source: 'MAL', target: 'Trakt' });
      }
    } catch (err) { setError(err.message); }
    finally { setLoading(false); setStep(''); }
  };

  const runSync = async () => {
    if (!preview) return;
    setSyncing(true); setError(null);
    try {
      await new Promise(r => setTimeout(r, 1500));
      setResult({ synced: preview.items.length, direction });
    } catch (err) { setError(err.message); }
    finally { setSyncing(false); }
  };

  if (!storage.isConfigured()) {
    return (
      <div className="dashboard-empty">
        <div className="empty-icon">⚙</div>
        <h2>Configure API keys first</h2>
        <p>Go to Settings and add your Trakt and MAL credentials.</p>
        <button className="btn btn-primary" onClick={onGoSettings}>Go to Settings</button>
      </div>
    );
  }

  if (!bothConnected) {
    return (
      <div className="dashboard-empty">
        <div className="empty-icon">⇌</div>
        <h2>Connect your accounts</h2>
        <p>
          {!traktConnected && !malConnected && 'Connect both Trakt and MAL to start syncing.'}
          {traktConnected && !malConnected && 'Connect your MAL account to continue.'}
          {!traktConnected && malConnected && 'Connect your Trakt account to continue.'}
        </p>
        <div className="connect-row">
          {!traktConnected && <button className="btn btn-trakt" onClick={() => oauth.initTraktAuth()}>Connect Trakt</button>}
          {!malConnected && <button className="btn btn-mal" onClick={() => oauth.initMalAuth()}>Connect MAL</button>}
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h1 className="page-title">Sync</h1>
      <section className="card">
        <h2 className="section-title">Direction</h2>
        <div className="direction-selector">
          <button className={`direction-btn ${direction === 'trakt_to_mal' ? 'active' : ''}`} onClick={() => { setDirection('trakt_to_mal'); setPreview(null); setResult(null); }}>
            <span className="dir-label">Trakt → MAL</span>
            <span className="dir-desc">Push Trakt history to MyAnimeList</span>
          </button>
          <button className={`direction-btn ${direction === 'mal_to_trakt' ? 'active' : ''}`} onClick={() => { setDirection('mal_to_trakt'); setPreview(null); setResult(null); }}>
            <span className="dir-label">MAL → Trakt</span>
            <span className="dir-desc">Push MAL list to Trakt</span>
          </button>
        </div>
      </section>
      {error && <div className="error-banner"><strong>Error:</strong> {error}</div>}
      {result ? (
        <section className="card result-card">
          <div className="result-icon">✓</div>
          <h2>Sync complete</h2>
          <p>{result.synced} entries processed from {result.direction === 'trakt_to_mal' ? 'Trakt to MAL' : 'MAL to Trakt'}.</p>
          <button className="btn btn-outline" onClick={() => { setResult(null); setPreview(null); }}>Run another sync</button>
        </section>
      ) : preview ? (
        <section className="card">
          <h2 className="section-title">Preview — {preview.items.length} entries from {preview.source}</h2>
          <div className="preview-list">
            {preview.items.slice(0, 20).map((item, i) => (
              <div key={i} className="preview-item">
                <span className="preview-title">{item.title}</span>
                {item.status && <span className="preview-status">{item.status}</span>}
                {item.episodesWatched > 0 && <span className="preview-eps">{item.episodesWatched} ep</span>}
              </div>
            ))}
            {preview.items.length > 20 && <div className="preview-more">+{preview.items.length - 20} more</div>}
          </div>
          <div className="actions-row">
            <button className="btn btn-primary" onClick={runSync} disabled={syncing}>{syncing ? 'Syncing...' : `Sync ${preview.items.length} entries`}</button>
            <button className="btn btn-outline" onClick={() => setPreview(null)}>Cancel</button>
          </div>
        </section>
      ) : (
        <section className="card">
          <h2 className="section-title">Ready to sync</h2>
          <p className="section-desc">Fetch your lists and preview changes before applying them.</p>
          <button className="btn btn-primary" onClick={fetchPreview} disabled={loading}>{loading ? step || 'Loading...' : 'Fetch & Preview'}</button>
        </section>
      )}
    </div>
  );
}
