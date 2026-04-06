# Netflix-Style Media App — JS Assessment

A Netflix-style streaming UI built in **React + Vite** using the live **IMDb REST API**.

## Features
- 🎬 Live movie/TV data from [imdbapi.dev](https://imdbapi.dev)
- 🔐 Firebase Email/Password Authentication + Sign-up
- 📋 Watchlist & Watch History (persisted in localStorage)
- 🔍 Search with debounce & suggestions
- 📡 Offline mode with Cache API fallback + reconnect refresh
- 🎞 Movie preview modal with animations
- 🗂 Category filtering: Home, TV Shows, Movies, Video Games
- ♾️ Infinite scroll with IntersectionObserver (no memory leaks)
- 📺 Today's Top Show hero section

## Setup

### 1. Install dependencies
```bash
cd netflix-app
npm install
```

### 2. Add Firebase credentials
Create `netflix-app/.env.local`:
```
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Run
```bash
npm run dev
```
App runs at `http://localhost:5173`

## Tech Stack
- React 18, Vite, React Router
- Firebase Auth
- IMDb REST API (`api.imdbapi.dev`)
- Vanilla CSS (Brutalist design language)
