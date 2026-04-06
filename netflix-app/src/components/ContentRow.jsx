import { useState, useEffect, useRef, useCallback } from 'react';
import ContentCard from './ContentCard';
import PreviewModal from './PreviewModal';
import { fetchContent } from '../utils/api';
import { useAppContext } from '../context/app-context';
import './ContentRow.css';

export default function ContentRow({ category }) {
  const [items, setItems] = useState([]);
  const [pageToken, setPageToken] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const observer = useRef();
  const isMountedRef = useRef(true);
  const { watchlist, addToWatchlist, removeFromWatchlist, addToHistory } = useAppContext();

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    const result = await fetchContent(pageToken, 20, category);
    if (!isMountedRef.current) {
      return;
    }

    setItems((prev) => {
      const existingIds = new Set(prev.map((item) => item.id));
      const newItems = result.items.filter((item) => !existingIds.has(item.id));
      return [...prev, ...newItems];
    });
    setHasMore(result.hasMore);
    setPageToken(result.nextPageToken);
    setLoading(false);
  }, [pageToken, category, loading, hasMore]);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      observer.current?.disconnect();
    };
  }, []);

  const lastElementRef = useCallback((node) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore) {
        loadMore();
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, hasMore, loadMore]);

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
    <div className="content-grid-container">
      <h2 className="section-title">
        {category ? (category === 'tvshow' ? 'TV Shows' : category === 'movie' ? 'Movies' : 'Video Games') : 'All Content'}
      </h2>
      <div className="content-grid">
        {items.map((item, index) => {
          if (items.length === index + 1) {
            return (
              <div ref={lastElementRef} key={item.id}>
                <ContentCard
                  item={item}
                  onClick={handlePreview}
                  onPlay={handlePreview}
                  onToggleWatchlist={handleToggleWatchlist}
                  inWatchlist={watchlist.some((existingItem) => existingItem.id === item.id)}
                />
              </div>
            );
          } else {
            return (
              <ContentCard
                key={item.id}
                item={item}
                onClick={handlePreview}
                onPlay={handlePreview}
                onToggleWatchlist={handleToggleWatchlist}
                inWatchlist={watchlist.some((existingItem) => existingItem.id === item.id)}
              />
            );
          }
        })}
      </div>
      {hasMore && <div ref={lastElementRef} className="content-sentinel" aria-hidden="true" />}
      {loading && <div className="loading-spinner"></div>}
      {previewItem && <PreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />}
    </div>
  );
}
