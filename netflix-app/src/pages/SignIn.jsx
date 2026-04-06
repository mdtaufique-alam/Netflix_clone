import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '../utils/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { useAppContext } from '../context/app-context';
import './SignIn.css';

export default function SignIn({ initialMode = 'signin' }) {
  const navigate = useNavigate();
  const { setAuthenticatedSession, setGuestSession } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [mode, setMode] = useState(initialMode);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter credentials.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = mode === 'signup'
        ? await createUserWithEmailAndPassword(auth, email, password)
        : await signInWithEmailAndPassword(auth, email, password);

      setAuthenticatedSession(response.user);
      navigate('/browse');
    } catch (err) {
      setError(`Failed to ${mode === 'signup' ? 'create account' : 'authenticate'} with Firebase: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestSignIn = () => {
    setGuestSession();
    navigate('/browse');
  };

  return (
    <div className="signin-container">
      <div className="signin-overlay fade-in">
        <div className="signin-box brutalist-box slide-up">
          <h1 className="logo-massive brutal-title">META-FLIX</h1>
          <h2 className="acid-accent">
            {mode === 'signup' ? 'Create your account' : 'Authenticate to Enter'}
          </h2>

          <div className="auth-switch sharp-box">
            <button
              type="button"
              className={`auth-switch-btn ${mode === 'signin' ? 'is-active' : ''}`}
              onClick={() => setMode('signin')}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`auth-switch-btn ${mode === 'signup' ? 'is-active' : ''}`}
              onClick={() => setMode('signup')}
            >
              Sign Up
            </button>
          </div>
          
          <form className="auth-form" onSubmit={handleSubmit}>
            {error && <div className="error-banner">{error}</div>}
            <input 
              type="email" 
              placeholder="Email Address" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              className="brutal-input"
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              className="brutal-input"
            />
            
            <div className="auth-actions">
              <button 
                type="submit" 
                className="btn btn-acid brutal-btn" 
                disabled={loading}
              >
                {loading
                  ? (mode === 'signup' ? 'CREATING ACCOUNT...' : 'AUTHENTICATING...')
                  : (mode === 'signup' ? 'CREATE FIREBASE ACCOUNT' : 'FIREBASE SIGN IN')}
              </button>
              <button 
                type="button"
                className="btn btn-outline brutal-btn" 
                onClick={handleGuestSignIn}
              >
                ENTER AS GUEST
              </button>
            </div>
          </form>

          <p className="auth-footnote">
            {mode === 'signup' ? 'Already have an account?' : 'Need a Firebase account?'}{' '}
            <Link to={mode === 'signup' ? '/' : '/signup'}>
              {mode === 'signup' ? 'Sign in here' : 'Create one here'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
