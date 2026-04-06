import { useState, useEffect } from 'react';
import { fetchTopShow } from '../utils/api';
import { Play, Plus } from 'lucide-react';
import PreviewModal from './PreviewModal';
import { useAppContext } from '../context/app-context';
import './HeroSection.css';

export default function HeroSection() {
  const [show, setShow] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const { watchlist, addToWatchlist, removeFromWatchlist, addToHistory } = useAppContext();

  useEffect(() => {
    let isMounted = true;

    fetchTopShow().then((item) => {
      if (isMounted) {
        setShow(item);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  if (!show) return <div className="hero-skeleton"></div>;

  const inWatchlist = watchlist.some((item) => item.id === show.id);

  const handleOpenPreview = () => {
    addToHistory(show);
    setPreviewItem(show);
  };

  const handleToggleWatchlist = () => {
    if (inWatchlist) {
      removeFromWatchlist(show.id);
      return;
    }

    addToWatchlist(show);
  };

  return (
    <>
      <div className="hero-container fade-in">
        <div className="hero-backdrop" style={{ backgroundImage: `url(${show.backdropUrl})` }}>
          <div className="hero-gradient"></div>
        </div>
        <div className="hero-content slide-up">
          <p className="hero-kicker">Today&apos;s Top Show</p>
          <h1 className="hero-title">{show.name}</h1>
          <p className="hero-desc">{show.description}</p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={handleOpenPreview}>
              <Play size={20} style={{ marginRight: '8px' }}/> PREVIEW
            </button>
            <button className="btn btn-secondary" onClick={handleToggleWatchlist}>
              <Plus size={20} style={{ marginRight: '8px' }}/>
              {inWatchlist ? 'IN WATCHLIST' : 'WATCHLIST'}
            </button>
          </div>
        </div>
      </div>
      {previewItem && <PreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />}
    </>
  );
}
