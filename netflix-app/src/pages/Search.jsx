import { useState, useEffect } from 'react';
import { searchContent } from '../utils/api';
import ContentCard from '../components/ContentCard';
import PreviewModal from '../components/PreviewModal';
import { useAppContext } from '../context/app-context';
import './Search.css';

// Custom hook to debounce value and prevent unnecessary server calls
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

export default function Search() {
  const { watchlist, addToWatchlist, removeFromWatchlist, addToHistory } = useAppContext();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 400);
  const [results, setResults] = useState([]);
  const [resolvedQuery, setResolvedQuery] = useState('');
  const [previewItem, setPreviewItem] = useState(null);

  useEffect(() => {
    let cancelled = false;

    if (!debouncedQuery.trim()) {
      return undefined;
    }

    searchContent(debouncedQuery).then((data) => {
      if (!cancelled) {
        setResults(data);
        setResolvedQuery(debouncedQuery);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const loading = Boolean(query.trim()) && (query !== debouncedQuery || resolvedQuery !== debouncedQuery);
  const suggestions = results.slice(0, 6);

  const handlePreview = (item) => {
    addToHistory(item);
    setPreviewItem(item);
  };

  const handleToggleWatchlist = (item) => {
    if (watchlist.some((existingItem) => existingItem.id === item.id)) {
      removeFromWatchlist(item.id);
      return;
    }

    addToWatchlist(item);
  };

  return (
    <div className="search-container fade-in">
      <div className="search-header">
        <input 
          type="text" 
          className="search-input sharp-box" 
          placeholder="Search by name, ID, or year..."
          value={query}
          onChange={(e) => {
            const nextValue = e.target.value;
            setQuery(nextValue);
            if (!nextValue.trim()) {
              setResults([]);
              setResolvedQuery('');
            }
          }}
          autoFocus
        />

        {query.trim() && suggestions.length > 0 && (
          <div className="search-suggestions sharp-box">
            {suggestions.map((item) => (
              <button
                key={item.id}
                type="button"
                className="search-suggestion"
                onClick={() => handlePreview(item)}
              >
                <img src={item.imageUrl} alt={item.name} />
                <span>
                  {item.name} <strong>{item.releaseYear}</strong>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      
      {loading && <div className="loading-spinner"></div>}

      {!loading && debouncedQuery && results.length === 0 && (
        <div className="no-results">No results found for "{debouncedQuery}"</div>
      )}

      {!loading && results.length > 0 && (
        <div className="content-grid" style={{ padding: '0 4rem' }}>
          {results.map(item => (
            <ContentCard
              key={item.id}
              item={item}
              onClick={handlePreview}
              onPlay={handlePreview}
              onToggleWatchlist={handleToggleWatchlist}
              inWatchlist={watchlist.some((existingItem) => existingItem.id === item.id)}
            />
          ))}
        </div>
      )}

      {previewItem && <PreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />}
    </div>
  );
}
