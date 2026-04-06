const cachedItems = new Map();

const saveCachedItems = () => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const serializedItems = JSON.stringify(Array.from(cachedItems.values()).slice(0, 300));
    localStorage.setItem('cachedContentIndex', serializedItems);
  } catch {
    // Ignore quota or serialization failures and keep runtime cache only.
  }
};

const loadCachedItems = () => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const savedItems = JSON.parse(localStorage.getItem('cachedContentIndex') || '[]');
    savedItems.forEach((item) => {
      cachedItems.set(item.id, item);
    });
  } catch {
    localStorage.removeItem('cachedContentIndex');
  }
};

loadCachedItems();

const registerItems = (items) => {
  items.forEach((item) => {
    cachedItems.set(item.id, item);
  });

  saveCachedItems();
};

const mapImdbToItem = (title) => {
  const fallbackId = `${title.primaryTitle || title.originalTitle || 'unknown'}-${title.startYear || 'na'}`;
  const normalizedType = (() => {
    if (title.type === 'VIDEO_GAME') return 'games';
    if (title.type === 'TV_SERIES' || title.type === 'TV_MINI_SERIES') return 'tvshow';
    return 'movie';
  })();

  return {
    id: title.id || fallbackId,
    name: title.primaryTitle || title.originalTitle || 'Unknown Title',
    releaseYear: title.startYear || 'N/A',
    type: normalizedType,
    genre: (title.genres && title.genres.length > 0) ? title.genres[0] : 'Drama',
    imageUrl: title.primaryImage ? title.primaryImage.url : 'https://picsum.photos/400/600?grayscale',
    backdropUrl: title.primaryImage ? title.primaryImage.url : 'https://picsum.photos/1200/600?grayscale',
    description: title.plot || 'A compelling story unfolding on the screen. Prepare yourself for unexpected turns and powerful performances.',
    rating: title.rating && title.rating.aggregateRating ? title.rating.aggregateRating.toFixed(1) : 'NR',
  };
};

const cachedFetch = async (url) => {
  try {
    const response = await fetch(url);
    if (response.ok) {
      const clone = response.clone();
      if ('caches' in window) {
        caches.open('imdb-api-cache').then(cache => {
          cache.put(url, clone);
        });
      }
      return response.json();
    }
    throw new Error('Network response non OK');
  } catch {
    if ('caches' in window) {
      const cache = await caches.open('imdb-api-cache');
      const cachedResponse = await cache.match(url);
      if (cachedResponse) {
        return cachedResponse.json();
      }
    }
    return null;
  }
};

export const fetchTopShow = async () => {
  const data = await cachedFetch('https://api.imdbapi.dev/titles?pageSize=1&sortBy=SORT_BY_POPULARITY&sortOrder=DESC');
  if (data && data.titles && data.titles.length > 0) {
    const item = mapImdbToItem(data.titles[0]);
    registerItems([item]);
    return item;
  }
  return {
    id: 'fallback1', name: 'The Architect', releaseYear: 2025, type: 'movie', 
    genre: 'Sci-Fi', imageUrl: 'https://picsum.photos/seed/arch/400/600',
    backdropUrl: 'https://picsum.photos/seed/arch/1200/600', description: 'Offline fallback mode.',
    rating: '9.9'
  };
};

export const fetchContent = async (pageToken = null, limit = 20, localType = null) => {
  let url = `https://api.imdbapi.dev/titles?pageSize=${limit}&sortBy=SORT_BY_POPULARITY&sortOrder=DESC&minVoteCount=1000`;
  
  if (pageToken) {
    url += `&pageToken=${encodeURIComponent(pageToken)}`;
  }
  
  if (localType) {
    let imdbType = '';
    if (localType === 'movie') imdbType = 'MOVIE';
    else if (localType === 'tvshow') imdbType = 'TV_SERIES';
    else if (localType === 'games') imdbType = 'VIDEO_GAME';
    if (imdbType) url += `&types=${imdbType}`;
  }

  const data = await cachedFetch(url);
  if (!data) return { items: [], hasMore: false, total: 0 };

  const validTitles = (data.titles || []).filter(t => t.primaryImage && t.primaryImage.url);
  const items = validTitles.map(mapImdbToItem);
  registerItems(items);

  return {
    items,
    nextPageToken: data.nextPageToken || null,
    hasMore: !!data.nextPageToken,
    total: data.totalCount || 0
  };
};

const filterCachedItems = (query) => {
  const normalizedQuery = query.trim().toLowerCase();

  return Array.from(cachedItems.values()).filter((item) => (
    item.name.toLowerCase().includes(normalizedQuery)
    || String(item.id).toLowerCase().includes(normalizedQuery)
    || String(item.releaseYear).toLowerCase().includes(normalizedQuery)
  ));
};

export const searchContent = async (query) => {
  if (!query) return [];
  const localMatches = filterCachedItems(query);

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return localMatches.slice(0, 20);
  }

  const url = `https://api.imdbapi.dev/search/titles?query=${encodeURIComponent(query)}&limit=20`;
  const data = await cachedFetch(url);

  if (!data || !data.titles) return localMatches.slice(0, 20);

  const remoteMatches = data.titles.map(mapImdbToItem);
  registerItems(remoteMatches);

  const mergedMatches = new Map();
  [...localMatches, ...remoteMatches].forEach((item) => {
    const matchesQuery = (
      item.name.toLowerCase().includes(query.trim().toLowerCase())
      || String(item.id).toLowerCase().includes(query.trim().toLowerCase())
      || String(item.releaseYear).toLowerCase().includes(query.trim().toLowerCase())
    );

    if (matchesQuery) {
      mergedMatches.set(item.id, item);
    }
  });

  return Array.from(mergedMatches.values()).slice(0, 20);
};
