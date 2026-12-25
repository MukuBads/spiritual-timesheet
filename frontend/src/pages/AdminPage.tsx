import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { Activity } from '../api/types';

const SCORING_PRESETS: Record<string, string> = {
  PER_UNIT: '{"pointsPerUnit": 2}',
  BOOLEAN: '{"points": 10}',
  TIME_BEFORE: '{"cutoff": "05:30", "points": 15}',
  TIERED: '{"tiers": [{"min": 15, "points": 5}, {"min": 30, "points": 10}]}',
};

export const AdminPage: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Activity form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('rounds');
  const [scoringType, setScoringType] = useState('PER_UNIT');
  const [scoringConfig, setScoringConfig] = useState(SCORING_PRESETS.PER_UNIT);
  const [maxPoints, setMaxPoints] = useState('32');
  const [displayOrder, setDisplayOrder] = useState('1');

  // Group form state
  const [groupName, setGroupName] = useState('');
  const [groupDesc, setGroupDesc] = useState('');

  const loadData = () => {
    apiFetch<Activity[]>('/api/v1/admin/activities').then(setActivities).catch(() => {});
    apiFetch<any[]>('/api/v1/admin/groups').then(setGroups).catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleScoringTypeChange = (type: string) => {
    setScoringType(type);
    setScoringConfig(SCORING_PRESETS[type] || '{}');
  };

  const handleCreateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const parsedConfig = JSON.parse(scoringConfig);
      await apiFetch('/api/v1/admin/activities', {
        method: 'POST',
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          name: name.trim(),
          unit: unit.trim(),
          scoringType,
          scoringConfig: parsedConfig,
          maxPoints: Number(maxPoints),
          active: true,
          displayOrder: Number(displayOrder) || activities.length + 1,
        }),
      });
      setCode('');
      setName('');
      setDisplayOrder(String(activities.length + 2));
      setMessage('Activity created.');
      loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to create activity. Check your JSON config.');
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await apiFetch('/api/v1/admin/groups', {
        method: 'POST',
        body: JSON.stringify({
          name: groupName.trim(),
          description: groupDesc.trim(),
          active: true,
        }),
      });
      setGroupName('');
      setGroupDesc('');
      setMessage('Group created.');
      loadData();
    } catch (err: any) {
      setError(err?.message || 'Failed to create group.');
    }
  };

  return (
    <>
      {error && <div className="error">{error}</div>}
      {message && <div className="card" style={{ borderLeft: '4px solid #2e7d32' }}>{message}</div>}

      <div className="card">
        <h2>Tracked Activities & Scoring Rules</h2>
        <table>
          <thead>
            <tr><th>Code</th><th>Name</th><th>Unit</th><th>Type</th><th>Max Points</th><th>Active</th></tr>
          </thead>
          <tbody>
            {activities.map(a => (
              <tr key={a.id}>
                <td>{a.code}</td>
                <td>{a.name}</td>
                <td>{a.unit}</td>
                <td>{a.scoringType}</td>
                <td>{a.maxPoints}</td>
                <td>{a.active ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 style={{ marginTop: '1.5rem' }}>Add Activity</h3>
        <form onSubmit={handleCreateActivity}>
          <label>Code (e.g. CHANTING)</label>
          <input value={code} onChange={e => setCode(e.target.value)} required placeholder="CHANTING" />

          <label>Name (e.g. Japa Rounds)</label>
          <input value={name} onChange={e => setName(e.target.value)} required placeholder="Japa Rounds" />

          <label>Unit (e.g. rounds, mins, yes/no, HH:mm)</label>
          <input value={unit} onChange={e => setUnit(e.target.value)} required />

          <label>Scoring Type</label>
          <select value={scoringType} onChange={e => handleScoringTypeChange(e.target.value)}>
            <option value="PER_UNIT">PER_UNIT</option>
            <option value="BOOLEAN">BOOLEAN</option>
            <option value="TIME_BEFORE">TIME_BEFORE</option>
            <option value="TIERED">TIERED</option>
          </select>

          <label>Scoring Config (JSON)</label>
          <input value={scoringConfig} onChange={e => setScoringConfig(e.target.value)} required />

          <label>Max Points</label>
          <input type="number" min="0" step="0.5" value={maxPoints} onChange={e => setMaxPoints(e.target.value)} required />

          <label>Display Order</label>
          <input type="number" min="1" value={displayOrder} onChange={e => setDisplayOrder(e.target.value)} required />

          <button type="submit">Create Activity</button>
        </form>
      </div>

      <div className="card">
        <h2>Groups</h2>
        <ul>
          {groups.map(g => (
            <li key={g.id}><strong>{g.name}</strong> — {g.description || 'No description'}</li>
          ))}
        </ul>

        <h3 style={{ marginTop: '1.5rem' }}>Add Group</h3>
        <form onSubmit={handleCreateGroup}>
          <label>Group Name</label>
          <input value={groupName} onChange={e => setGroupName(e.target.value)} required placeholder="Mumbai Central BV" />

          <label>Description</label>
          <input value={groupDesc} onChange={e => setGroupDesc(e.target.value)} placeholder="Weekly Saturday satsang" />

          <button type="submit">Create Group</button>
        </form>
      </div>
    </>
  );
};
