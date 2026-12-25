import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <>
      <nav className="nav">
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <Link to="/dashboard"><strong>Spiritual Timesheet</strong></Link>
          {user && <Link to="/dashboard">Daily Log</Link>}
          {user && <Link to="/history">History</Link>}
          {user && (user.role === 'LEADER' || user.role === 'ADMIN') && <Link to="/leader">Leader</Link>}
          {user && user.role === 'ADMIN' && <Link to="/admin">Admin</Link>}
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
      <main className="container">{children}</main>
    </>
  );
};
