import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';

export const LeaderDashboardPage: React.FC = () => {
  const [board, setBoard] = useState<any[]>([]);
  const [missing, setMissing] = useState<any[]>([]);

  useEffect(() => {
    apiFetch<any[]>('/api/v1/leader/leaderboard').then(setBoard).catch(() => {});
    apiFetch<any[]>('/api/v1/leader/missing-members').then(setMissing).catch(() => {});
  }, []);

  return (
    <>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2>Group Leaderboard (Last 7 Days)</h2>
          <a className="btn" href="/api/v1/leader/export.csv" style={{ textDecoration: 'none' }}>Export CSV</a>
        </div>
        <table>
          <thead><tr><th>Rank</th><th>Member</th><th>Entries</th><th>Total Points</th></tr></thead>
          <tbody>
            {board.map(r => (
              <tr key={r.userId}><td>#{r.rank}</td><td>{r.fullName}</td><td>{r.entriesCount}</td><td>{r.totalPoints}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h2>Missing Today</h2>
        {missing.length === 0 ? <p>Everyone has submitted today!</p> : (
          <ul>{missing.map(m => <li key={m.userId}>{m.fullName} ({m.email})</li>)}</ul>
        )}
      </div>
    </>
  );
};
