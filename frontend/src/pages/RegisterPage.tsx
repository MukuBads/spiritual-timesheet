import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { GroupOption } from '../api/types';

export const RegisterPage: React.FC = () => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [groupId, setGroupId] = useState('');
  const [groups, setGroups] = useState<GroupOption[]>([]);
  const [error, setError] = useState('');
  const nav = useNavigate();

  useEffect(() => {
    apiFetch<GroupOption[]>('/api/v1/auth/groups').then(setGroups).catch(() => {});
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, password, groupId: groupId || null })
      });
      nav('/login');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 420, margin: '2rem auto' }}>
      <h2>Register</h2>
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit}>
        <label>Full Name <input required value={fullName} onChange={e => setFullName(e.target.value)} /></label>
        <label>Email <input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label>Password (min 8 chars) <input type="password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></label>
        <label>Bhakti Vriksha Group
          <select value={groupId} onChange={e => setGroupId(e.target.value)}>
            <option value="">-- Select a group --</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </label>
        <button className="btn" type="submit" style={{ width: '100%' }}>Create Account</button>
      </form>
      <p style={{ marginTop: '1rem', fontSize: '0.9rem' }}>Already registered? <Link to="/login">Sign in</Link></p>
    </div>
  );
};
