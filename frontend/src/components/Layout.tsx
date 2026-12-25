import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/sadhana.css';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();

  return (
    <>
      <nav className="nav no-print">
        <div className="nav-links">
          <Link to="/dashboard" className="brand-title">
            <span className="brand-lotus" aria-hidden="true">🪷</span>
            <span>Bhakti Vriksha Sadhana</span>
          </Link>
          {user && (
            <Link to="/dashboard" className={pathname === '/dashboard' ? 'active' : ''}>
              Daily Log
            </Link>
          )}
          {user && (
            <Link to="/history" className={pathname === '/history' ? 'active' : ''}>
              Sadhana Chart
            </Link>
          )}
          {user && (user.role === 'LEADER' || user.role === 'ADMIN') && (
            <Link to="/leader" className={pathname === '/leader' ? 'active' : ''}>
              Leader
            </Link>
          )}
          {user && user.role === 'ADMIN' && (
            <Link to="/admin" className={pathname === '/admin' ? 'active' : ''}>
              Admin
            </Link>
          )}
        </div>
        <div>
          {user ? (
            <button
              className="btn btn-secondary"
              onClick={async () => {
                await logout();
                nav('/login');
              }}
            >
              Sign out ({user.fullName})
            </button>
          ) : (
            <Link to="/login">Sign in</Link>
          )}
        </div>
      </nav>
      <main className="container">
        {user && (
          <div className="sadhana-banner no-print">
            <div>
              <h2>Hare Krishna, {user.fullName}</h2>
              <span>
                Mangala Arati (8) · Japa Chanting (Max 72) · Book Reading (Max 20) — Daily Max 100
              </span>
            </div>
            <div className="banner-mantra">📿 Hare Kṛṣṇa · Bhakti Vriksha</div>
          </div>
        )}
        {children}
      </main>
    </>
  );
};
