import React, { useEffect, useMemo, useState } from 'react';
import { apiFetch } from '../api/client';
import { Activity, EntryView } from '../api/types';

export const HistoryPage: React.FC = () => {
  const now = new Date();
  const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [month, setMonth] = useState(defaultMonth);
  const [entries, setEntries] = useState<EntryView[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    apiFetch<Activity[]>('/api/v1/activities').then(setActivities).catch(() => {});
  }, []);

  useEffect(() => {
    const [y, m] = month.split('-').map(Number);
    const lastDay = new Date(y, m, 0).getDate();
    const from = `${month}-01`;
    const to = `${month}-${String(lastDay).padStart(2, '0')}`;
    apiFetch<{ content: EntryView[] }>(`/api/v1/entries?from=${from}&to=${to}&page=0&size=35`)
      .then(r => setEntries(r.content))
      .catch(() => setEntries([]));
  }, [month]);

  const codeById = useMemo(() => {
    const map: Record<string, string> = {};
    activities.forEach(a => { map[a.id] = a.code; });
    return map;
  }, [activities]);

  const entryByDate = useMemo(() => {
    const map: Record<string, EntryView> = {};
    entries.forEach(e => { map[e.entryDate] = e; });
    return map;
  }, [entries]);

  const rows = useMemo(() => {
    const [y, m] = month.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = [];
    let weeklyRunning = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${month}-${String(d).padStart(2, '0')}`;
      const dayLabel = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')} - ${dayNames[new Date(y, m - 1, d).getDay()]}`;
      const entry = entryByDate[dateStr];

      let scoreA = 0;
      let scoreB = 0;
      let scoreC = 0;

      if (entry) {
        entry.items.forEach(item => {
          const code = codeById[item.activityId] || '';
          const pts = Number(item.pointsAwarded || 0);
          if (code === 'MANGALA_ARATI') scoreA += pts;
          else if (code.startsWith('CHANTING_')) scoreB += pts;
          else if (code === 'BOOK_READING') scoreC += pts;
        });
      }

      const total = entry ? Number(entry.totalPoints || 0) : 0;
      weeklyRunning += total;
      const isWeekEnd = d % 7 === 0 || d === daysInMonth;
      const weeklyScore = isWeekEnd ? weeklyRunning : null;
      if (isWeekEnd) weeklyRunning = 0;

      result.push({
        dateStr,
        dayLabel,
        scoreA,
        scoreB,
        scoreC,
        notes: entry?.notes || '',
        total,
        weeklyScore,
      });
    }
    return result;
  }, [month, entryByDate, codeById]);

  const totals = useMemo(() => ({
    a: rows.reduce((s, r) => s + r.scoreA, 0),
    b: rows.reduce((s, r) => s + r.scoreB, 0),
    c: rows.reduce((s, r) => s + r.scoreC, 0),
    grand: rows.reduce((s, r) => s + r.total, 0),
  }), [rows]);

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <h2 style={{ margin: 0 }}>Monthly Sadhana Chart</h2>
        <div style={{ width: '180px' }}>
          <input type="month" value={month} onChange={e => setMonth(e.target.value)} />
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date / Day</th>
              <th>Mangala Arati (A)</th>
              <th>Chanting (B)</th>
              <th>Book Reading (C)</th>
              <th>Book / Notes</th>
              <th>Total (A+B+C)</th>
              <th>Weekly Score</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.dateStr} className={r.weeklyScore !== null ? 'week-row' : ''}>
                <td><strong>{r.dayLabel}</strong></td>
                <td>{r.scoreA || '-'}</td>
                <td>{r.scoreB || '-'}</td>
                <td>{r.scoreC || '-'}</td>
                <td>{r.notes || '-'}</td>
                <td><span className="score-pill">{r.total.toFixed(0)}</span></td>
                <td>{r.weeklyScore !== null ? <strong>{r.weeklyScore.toFixed(0)}</strong> : ''}</td>
              </tr>
            ))}
            <tr className="grand-total-row">
              <td>Grand Total</td>
              <td>{totals.a.toFixed(0)}</td>
              <td>{totals.b.toFixed(0)}</td>
              <td>{totals.c.toFixed(0)}</td>
              <td></td>
              <td>{totals.grand.toFixed(0)}</td>
              <td>{totals.grand.toFixed(0)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
