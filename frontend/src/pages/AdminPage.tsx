import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { Activity } from '../api/types';

export const AdminPage: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [groups, setGroups] = useState<any[]>([]);

  useEffect(() => {
    apiFetch<Activity[]>('/api/v1/admin/activities').then(setActivities).catch(() => {});
    apiFetch<any[]>('/api/v1/admin/groups').then(setGroups).catch(() => {});
  }, []);

  return (
    <>
      <div className="card">
        <h2>Tracked Activities & Scoring Rules</h2>
        <table>
          <thead><tr><th>Code</th><th>Name</th><th>Type</th><th>Max Points</th><th>Active</th></tr></thead>
          <tbody>
            {activities.map(a => (
              <tr key={a.id}><td>{a.code}</td><td>{a.name}</td><td>{a.scoringType}</td><td>{a.maxPoints}</td><td>{a.active ? 'Yes' : 'No'}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h2>Groups</h2>
        <ul>{groups.map(g => <li key={g.id}>{g.name} — {g.description || 'No description'}</li>)}</ul>
      </div>
    </>
  );
};
