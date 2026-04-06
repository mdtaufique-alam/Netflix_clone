import React from 'react';
import { Check, Play, Plus } from 'lucide-react';
import './ContentCard.css';

const ContentCard = React.memo(({ item, onClick, onPlay, onToggleWatchlist, inWatchlist = false }) => {
  return (
    <div
      className="content-card sharp-box fade-in"
      onClick={() => onClick(item)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onClick(item);
        }
      }}
    >
      <img 
        src={item.imageUrl} 
        alt={item.name} 
        className="card-img" 
        loading="lazy" 
      />
      <div className="card-overlay">
        <h3>{item.name}</h3>
        <p>{item.releaseYear} • {item.rating}/10</p>
        <div className="card-actions">
          <button
            className="icon-btn"
            aria-label={`Preview ${item.name}`}
            onClick={(event) => {
              event.stopPropagation();
              onPlay?.(item);
            }}
          >
            <Play size={20}/>
          </button>
          <button
            className="icon-btn"
            aria-label={inWatchlist ? `Remove ${item.name} from watchlist` : `Add ${item.name} to watchlist`}
            onClick={(event) => {
              event.stopPropagation();
              onToggleWatchlist?.(item);
            }}
          >
            {inWatchlist ? <Check size={20}/> : <Plus size={20}/>}
          </button>
        </div>
      </div>
    </div>
  );
});

export default ContentCard;
