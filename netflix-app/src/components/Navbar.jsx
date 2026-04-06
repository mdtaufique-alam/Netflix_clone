import { Link, useNavigate } from 'react-router-dom';
import { Search, User } from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
  const navigate = useNavigate();
  return (
    <nav className="navbar sharp-box">
      <div className="nav-left">
        <Link to="/browse" className="logo">STREAM-VANGUARD</Link>
        <div className="nav-links">
          <Link to="/browse">Home</Link>
          <Link to="/browse?category=tvshow">TV Shows</Link>
          <Link to="/browse?category=movie">Movies</Link>
          <Link to="/browse?category=games">Video Games</Link>
        </div>
      </div>
      <div className="nav-right">
        <button onClick={() => navigate('/search')} aria-label="Search" className="icon-btn">
          <Search size={24} />
        </button>
        <button onClick={() => navigate('/profile')} aria-label="Profile" className="icon-btn">
          <User size={24} />
        </button>
      </div>
    </nav>
  );
}
