import { useState, useEffect } from 'react';
import Settings from './components/Settings.jsx';
import Dashboard from './components/Dashboard.jsx';
import AuthCallback from './components/AuthCallback.jsx';
import { storage } from './services/storage.js';

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [traktConnected, setTraktConnected] = useState(false);
  const [malConnected, setMalConnected] = useState(false);

  useEffect(() => {
    const path = window.location.pathname;
    if (path.includes('/auth/trakt-callback') || path.includes('/auth/mal-callback')) {
      setPage('callback');
      return;
    }
    setTraktConnected(storage.isTraktConnected());
    setMalConnected(storage.isMalConnected());
  }, []);

  const refreshStatus = () => {
    setTraktConnected(storage.isTraktConnected());
    setMalConnected(storage.isMalConnected());
  };

  if (page === 'callback') {
    return <AuthCallback onDone={() => { refreshStatus(); setPage('dashboard'); window.history.replaceState({}, '', '/'); }} />;
  }

  return (
    <div className="app">
      <header>
        <div className="header-inner">
          <div className="logo">
            <span className="logo-icon">⇌</span>
            <span className="logo-text">AnimeSync</span>
          </div>
          <nav>
            <button className={`nav-btn ${page === 'dashboard' ? 'active' : ''}`} onClick={() => setPage('dashboard')}>Sync</button>
            <button className={`nav-btn ${page === 'settings' ? 'active' : ''}`} onClick={() => setPage('settings')}>Settings</button>
          </nav>
          <div className="status-dots">
            <span className={`dot ${traktConnected ? 'connected' : ''}`} title="Trakt">T</span>
            <span className={`dot ${malConnected ? 'connected' : ''}`} title="MAL">M</span>
          </div>
        </div>
      </header>
      <main>
        {page === 'dashboard' && <Dashboard traktConnected={traktConnected} malConnected={malConnected} onGoSettings={() => setPage('settings')} onConnectionChange={refreshStatus} />}
        {page === 'settings' && <Settings onConnectionChange={refreshStatus} />}
      </main>
    </div>
  );
}
