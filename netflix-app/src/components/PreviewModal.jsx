import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Play, Plus, X } from 'lucide-react';
import { useAppContext } from '../context/app-context';
import './PreviewModal.css';

export default function PreviewModal({ item, onClose }) {
  const { watchlist, addToWatchlist, removeFromWatchlist, addToHistory } = useAppContext();
  const [isClosing, setIsClosing] = useState(false);
  const [actionLabel, setActionLabel] = useState('');
  const closeTimerRef = useRef(null);

  const inWatchlist = watchlist.some((savedItem) => savedItem.id === item.id);

  const handleClose = useCallback(() => {
    if (closeTimerRef.current) {
      return;
    }

    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(onClose, 320);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current);
      }
      window.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [handleClose]);

  const handlePlay = () => {
    addToHistory(item);
    setActionLabel('Added to watch history');
  };

  const toggleWatchlist = () => {
    if (inWatchlist) {
      removeFromWatchlist(item.id);
      setActionLabel('Removed from watchlist');
      return;
    }

    addToWatchlist(item);
    setActionLabel('Added to watchlist');
  };

  if (!item) return null;

  return (
    <div className={`modal-overlay ${isClosing ? 'closing' : ''}`} onClick={handleClose}>
      <div
        className={`modal-content brutalist-box ${isClosing ? 'closing' : ''}`}
        onClick={(event) => event.stopPropagation()}
      >
        <button className="close-btn brutal-btn" onClick={handleClose}>
          <X size={28} />
        </button>

        <div className="modal-hero">
          <img src={item.backdropUrl} alt={item.name} className="modal-backdrop" />
          <div className="modal-gradient-overlay" />
          <div className="modal-hero-text">
            <h1 className="display-massive brutal-title">{item.name.toUpperCase()}</h1>
          </div>
        </div>

        <div className="modal-details">
          <div className="tech-mono meta-bar">
            <span className="badge-acid">{item.rating ? `${item.rating} ★` : 'N/A'}</span>
            <span className="badge-dark">{item.releaseYear}</span>
            <span className="badge-outline">{item.type.toUpperCase()}</span>
          </div>

          <p className="modal-desc">{item.description}</p>
          {actionLabel && <p className="modal-feedback">{actionLabel}</p>}

          <div className="modal-actions">
            <button className="btn-acid brutal-btn large-btn" onClick={handlePlay}>
              <Play fill="currentColor" size={24} /> INITIALIZE STREAM
            </button>
            <button
              className={`btn-outline brutal-btn large-btn ${inWatchlist ? 'is-active' : ''}`}
              onClick={toggleWatchlist}
            >
              {inWatchlist ? <Check size={24} /> : <Plus size={24} />}
              {inWatchlist ? 'IN ARCHIVE' : 'ADD TO ARCHIVE'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
