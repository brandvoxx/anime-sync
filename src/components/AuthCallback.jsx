import { useEffect, useState } from 'react';
import { oauth } from '../services/oauth.js';

export default function AuthCallback({ onDone }) {
  const [status, setStatus] = useState('Processing...');
  const [error, setError] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    const path = window.location.pathname;

    if (!code) {
      setError(params.get('error') || 'No authorization code received');
      return;
    }

    const handle = async () => {
      try {
        if (path.includes('trakt')) {
          setStatus('Exchanging Trakt token...');
          await oauth.handleTraktCallback(code, state);
          setStatus('Trakt connected!');
        } else if (path.includes('mal')) {
          setStatus('Exchanging MAL token...');
          await oauth.handleMalCallback(code, state);
          setStatus('MAL connected!');
        }
        setTimeout(onDone, 1200);
      } catch (err) {
        setError(err.message);
      }
    };

    handle();
  }, []);

  return (
    <div className="callback-page">
      <div className="callback-card">
        {error ? (
          <>
            <div className="callback-icon error">✕</div>
            <h2>Authentication Failed</h2>
            <p className="error-msg">{error}</p>
            <button className="btn btn-primary" onClick={onDone}>Back to Dashboard</button>
          </>
        ) : (
          <>
            <div className="callback-icon success">
              {status.includes('connected') ? '✓' : <span className="spinner" />}
            </div>
            <h2>{status}</h2>
            {status.includes('connected') && <p>Redirecting...</p>}
          </>
        )}
      </div>
    </div>
  );
}
