import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import PreviewModal from '../components/PreviewModal';
import { useAppContext } from '../context/app-context';
import './Profile.css';

export default function Profile() {
  const navigate = useNavigate();
  const {
    watchlist,
    watchHistory,
    removeFromWatchlist,
    addToHistory,
    session,
    signOutSession,
  } = useAppContext();
  const [previewItem, setPreviewItem] = useState(null);

  const handleOpenPreview = (item) => {
    addToHistory(item);
    setPreviewItem(item);
  };

  const handleSignOut = async () => {
    await signOutSession();
    navigate('/');
  };

  return (
    <div className="profile-container fade-in">
      <div className="profile-header">
        <div className="avatar sharp-box"></div>
        <div className="profile-info">
          <h1>{session?.label || 'Viewer Profile'}</h1>
          <p>{session?.email || (session?.mode === 'guest' ? 'Guest browsing session' : 'Signed out')}</p>
        </div>
      </div>
      
      <div className="profile-stats">
        <div className="stat-box sharp-box">
          <h3>Watchlist</h3>
          <p className="massive-num">{watchlist.length}</p>
        </div>
        <div className="stat-box sharp-box">
          <h3>Watch History</h3>
          <p className="massive-num">{watchHistory.length}</p>
        </div>
      </div>

      <div className="profile-actions">
        <button className="btn btn-secondary" onClick={handleSignOut}>
          Sign Out
        </button>
      </div>

      <section className="profile-section">
        <div className="section-copy">
          <h2>Watchlist</h2>
          <p>Saved titles ready to open again from your profile.</p>
        </div>
        <div className="profile-media-grid">
          {watchlist.length === 0 && <p className="empty-state sharp-box">Your watchlist is empty.</p>}
          {watchlist.map((item) => (
            <article key={item.id} className="profile-media-card sharp-box">
              <button type="button" className="media-poster" onClick={() => handleOpenPreview(item)}>
                <img src={item.imageUrl} alt={item.name} />
              </button>
              <div className="media-copy">
                <strong>{item.name}</strong>
                <span>{item.releaseYear} • {item.type}</span>
              </div>
              <button
                type="button"
                className="media-action"
                onClick={() => removeFromWatchlist(item.id)}
                aria-label={`Remove ${item.name} from watchlist`}
              >
                <Trash2 size={18} />
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="profile-section">
        <div className="section-copy">
          <h2>Watch History</h2>
          <p>Recent previews and plays recorded from thumbnail interactions.</p>
        </div>
        <div className="profile-media-grid">
          {watchHistory.length === 0 && <p className="empty-state sharp-box">Your watch history is empty.</p>}
          {watchHistory.map((item) => (
            <article key={item.id} className="profile-media-card sharp-box">
              <button type="button" className="media-poster" onClick={() => handleOpenPreview(item)}>
                <img src={item.imageUrl} alt={item.name} />
              </button>
              <div className="media-copy">
                <strong>{item.name}</strong>
                <span>{item.releaseYear} • {item.type}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {previewItem && <PreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />}
    </div>
  );
}
