import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();

  return (
    <>
      <nav className="nav">
        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <Link to="/dashboard" className="brand-title">🪷 Bhakti Vriksha Sadhana</Link>
          {user && <Link to="/dashboard" className={pathname === '/dashboard' ? 'active' : ''}>Daily Log</Link>}
          {user && <Link to="/history" className={pathname === '/history' ? 'active' : ''}>Sadhana Chart</Link>}
          {user && (user.role === 'LEADER' || user.role === 'ADMIN') && (
            <Link to="/leader" className={pathname === '/leader' ? 'active' : ''}>Leader</Link>
          )}
          {user && user.role === 'ADMIN' && (
            <Link to="/admin" className={pathname === '/admin' ? 'active' : ''}>Admin</Link>
          )}
        </div>
        <div>
          {user ? (
            <button className="btn btn-secondary" onClick={async () => { await logout(); nav('/login'); }}>
              Sign out ({user.fullName})
            </button>
          ) : (
            <Link to="/login">Sign in</Link>
          )}
        </div>
      </nav>
      <main className="container">
        {user && (
          <div className="sadhana-banner">
            <div>
              <h2>Hare Krishna, {user.fullName}</h2>
              <span>Mangala Arati (8) • Japa Chanting (Max 72) • Book Reading (Max 20) — Daily Max: 100</span>
            </div>
            <span>📿 Bhakti Vriksha Tracker</span>
          </div>
        )}
        {children}
      </main>
    </>
  );
};
