import { useEffect, useState } from 'react';
import { signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '../utils/firebase';
import { AppContext } from './app-context';

const loadFromStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch { return fallback; }
};

export function AppProvider({ children }) {
  const [watchlist, setWatchlist] = useState(() => loadFromStorage('watchlist', []));
  const [watchHistory, setWatchHistory] = useState(() => loadFromStorage('watchHistory', []));
  const [session, setSession] = useState(() => loadFromStorage('session', null));
  const [contentVersion, setContentVersion] = useState(0);

  useEffect(() => {
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    localStorage.setItem('watchHistory', JSON.stringify(watchHistory));
  }, [watchHistory]);

  useEffect(() => {
    if (session) {
      localStorage.setItem('session', JSON.stringify(session));
      return;
    }

    localStorage.removeItem('session');
  }, [session]);

  const addToWatchlist = (item) => {
    setWatchlist((prev) => {
      if (!prev.some((existingItem) => existingItem.id === item.id)) {
        return [item, ...prev];
      }
      return prev;
    });
  };

  const removeFromWatchlist = (id) => {
    setWatchlist((prev) => prev.filter((item) => item.id !== id));
  };

  const addToHistory = (item) => {
    setWatchHistory((prev) => {
      const filtered = prev.filter((existingItem) => existingItem.id !== item.id);
      return [item, ...filtered].slice(0, 50);
    });
  };

  const setGuestSession = () => {
    setSession({
      mode: 'guest',
      label: 'Guest User',
      email: null,
    });
  };

  const setAuthenticatedSession = (user) => {
    const fallbackLabel = user.email ? user.email.split('@')[0] : 'Firebase User';

    setSession({
      mode: 'firebase',
      label: user.displayName || fallbackLabel,
      email: user.email || null,
    });
  };

  const signOutSession = async () => {
    if (auth.currentUser) {
      await firebaseSignOut(auth);
    }

    setSession(null);
  };

  const refreshContent = () => {
    setContentVersion((version) => version + 1);
  };

  return (
    <AppContext.Provider
      value={{
        watchlist,
        addToWatchlist,
        removeFromWatchlist,
        watchHistory,
        addToHistory,
        session,
        setGuestSession,
        setAuthenticatedSession,
        signOutSession,
        contentVersion,
        refreshContent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
