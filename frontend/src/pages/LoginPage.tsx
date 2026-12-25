import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { refresh } = useAuth();
  const nav = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
      await refresh();
      nav('/dashboard');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 420, margin: '2rem auto' }}>
      <h2>Sign in</h2>
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit}>
        <label>Email <input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password <input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
        <button className="btn" type="submit" style={{ width: '100%' }}>Sign in</button>
      </form>
      <p style={{ marginTop: '1rem', fontSize: '0.9rem' }}>New member? <Link to="/register">Register</Link></p>
    </div>
  );
};
