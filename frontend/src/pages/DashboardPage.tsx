import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { Activity, EntryItemInput, MemberStats } from '../api/types';

export const DashboardPage: React.FC = () => {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [activities, setActivities] = useState<Activity[]>([]);
  const [values, setValues] = useState<Record<string, EntryItemInput>>({});
  const [notes, setNotes] = useState('');
  const [stats, setStats] = useState<MemberStats | null>(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadStats = () => apiFetch<MemberStats>('/api/v1/entries/stats').then(setStats).catch(() => {});

  useEffect(() => {
    apiFetch<Activity[]>('/api/v1/activities').then(setActivities);
    loadStats();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(''); setErr('');
    try {
      const items = activities.map(a => values[a.id] || { activityId: a.id });
      const saved = await apiFetch<{ totalPoints: number }>('/api/v1/entries', {
        method: 'POST',
        body: JSON.stringify({ entryDate: date, notes, items })
      });
      setMsg(`Saved! Total points for ${date}: ${saved.totalPoints}`);
      loadStats();
    } catch (e: any) {
      setErr(e.message);
    }
  };

  return (
    <>
      {stats && (
        <div className="grid" style={{ marginBottom: '1rem' }}>
          <div className="card"><div>Current Streak</div><h2>{stats.currentStreak}d</h2></div>
          <div className="card"><div>Longest Streak</div><h2>{stats.longestStreak}d</h2></div>
          <div className="card"><div>7-Day Points</div><h2>{stats.weeklyPoints}</h2></div>
          <div className="card"><div>30-Day Points</div><h2>{stats.monthlyPoints}</h2></div>
        </div>
      )}
      <div className="card">
        <h2>Log Daily Sadhana</h2>
        {msg && <div className="success">{msg}</div>}
        {err && <div className="error">{err}</div>}
        <form onSubmit={submit}>
          <label>Date <input type="date" value={date} onChange={e => setDate(e.target.value)} /></label>
          {activities.map(a => (
            <label key={a.id}>
              {a.name} ({a.unit}, max {a.maxPoints} pts)
              {a.scoringType === 'BOOLEAN' ? (
                <input type="checkbox" style={{ width: 'auto', marginLeft: 8 }}
                  onChange={e => setValues(v => ({ ...v, [a.id]: { activityId: a.id, booleanValue: e.target.checked } }))} />
              ) : a.scoringType === 'TIME_BEFORE' ? (
                <input type="time"
                  onChange={e => setValues(v => ({ ...v, [a.id]: { activityId: a.id, timeValue: e.target.value || null } }))} />
              ) : (
                <input type="number" step="0.5" min="0"
                  onChange={e => setValues(v => ({ ...v, [a.id]: { activityId: a.id, numericValue: e.target.value ? Number(e.target.value) : null } }))} />
              )}
            </label>
          ))}
          <label>Notes <textarea rows={2} value={notes} onChange={e => setNotes(e.target.value)} /></label>
          <button className="btn" type="submit">Save Entry</button>
        </form>
      </div>
    </>
  );
};
