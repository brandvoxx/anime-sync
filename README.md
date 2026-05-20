# AnimeSync — Trakt ↔ MAL

Bidirectional sync between Trakt.tv and MyAnimeList. Built with React + Vite + Vercel serverless functions.

## Setup

### 1. Clone and install

```bash
git clone https://github.com/brandvoxx/anime-sync.git
cd anime-sync
npm install
```

### 2. Deploy to Vercel

```bash
npm install -g vercel
vercel login
vercel --prod
```

### 3. Register API apps

Go to the deployed app Settings page and copy the redirect URIs. Then:

**Trakt** — https://trakt.tv/oauth/applications
- Redirect URI: `https://your-app.vercel.app/auth/trakt-callback`
- CORS Origin: `https://your-app.vercel.app`

**MAL** — https://myanimelist.net/apiconfig
- App type: `web`
- Redirect URI: `https://your-app.vercel.app/auth/mal-callback`

**ids.moe** — https://ids.moe (free tier available)

### 4. Enter keys in app Settings and connect accounts.
