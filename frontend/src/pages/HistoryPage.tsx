import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { EntryView } from '../api/types';

export const HistoryPage: React.FC = () => {
  const [entries, setEntries] = useState<EntryView[]>([]);
  useEffect(() => {
    apiFetch<{ content: EntryView[] }>('/api/v1/entries?page=0&size=30').then(r => setEntries(r.content));
  }, []);

  return (
    <div className="card">
      <h2>My Sadhana History</h2>
      <table>
        <thead><tr><th>Date</th><th>Total Points</th><th>Notes</th></tr></thead>
        <tbody>
          {entries.map(e => (
            <tr key={e.id}><td>{e.entryDate}</td><td>{e.totalPoints}</td><td>{e.notes || '-'}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
