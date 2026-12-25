import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { Activity, EntryView } from '../api/types';
import { MonthCalendarPicker } from '../components/MonthCalendarPicker';
import { useAuth } from '../context/AuthContext';
import {
  DAY_SHORT,
  MONTH_NAMES,
  decodeBookAndNotes,
  toLocalIsoDate,
  todayIso,
} from '../utils/sadhana';

type ViewMode = 'calendar' | 'chart';

export const HistoryPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const now = new Date();
  const today = todayIso();

  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1); // 1-12
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [entries, setEntries] = useState<EntryView[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiFetch<Activity[]>('/api/v1/activities')
      .then(setActivities)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const lastDay = new Date(year, month, 0).getDate();
    const mm = String(month).padStart(2, '0');
    const from = `${year}-${mm}-01`;
    const to = `${year}-${mm}-${String(lastDay).padStart(2, '0')}`;

    setLoading(true);
    apiFetch<{ content: EntryView[] }>(`/api/v1/entries?from=${from}&to=${to}&page=0&size=35`)
      .then(r => setEntries(r.content))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, [year, month]);

  const codeById = useMemo(() => {
    const map: Record<string, string> = {};
    activities.forEach(a => {
      map[a.id] = (a.code || '').toUpperCase();
    });
    return map;
  }, [activities]);

  const entryByDate = useMemo(() => {
    const map: Record<string, EntryView> = {};
    entries.forEach(e => {
      map[e.entryDate] = e;
    });
    return map;
  }, [entries]);

  const rows = useMemo(() => {
    const daysInMonth = new Date(year, month, 0).getDate();
    const mm = String(month).padStart(2, '0');
    const result = [];
    let weeklyRunning = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const dd = String(d).padStart(2, '0');
      const dateStr = `${year}-${mm}-${dd}`;
      const dow = new Date(year, month - 1, d).getDay();
      const dayLabel = `${dd}/${mm} - ${DAY_SHORT[dow]}`;
      const entry = entryByDate[dateStr];

      let scoreA = 0;
      let scoreB = 0;
      let scoreC = 0;
      let rBefore630 = 0;
      let r630to8 = 0;
      let r8to10 = 0;
      let r10to9p = 0;
      let rAfter9p = 0;
      let readingMins = 0;

      if (entry) {
        entry.items.forEach(item => {
          const code = codeById[item.activityId] || '';
          const pts = Number(item.pointsAwarded || 0);
          const num = Math.floor(Number(item.numericValue || 0));

          if (code === 'MANGALA_ARATI') scoreA += pts;
          else if (code === 'CHANTING_BEFORE_630') { rBefore630 += num; scoreB += pts; }
          else if (code === 'CHANTING_630_800') { r630to8 += num; scoreB += pts; }
          else if (code === 'CHANTING_800_1000') { r8to10 += num; scoreB += pts; }
          else if (code === 'CHANTING_1000_2100') { r10to9p += num; scoreB += pts; }
          else if (code === 'CHANTING_AFTER_2100') { rAfter9p += num; scoreB += pts; }
          else if (code.startsWith('CHANTING_')) scoreB += pts;
          else if (code === 'BOOK_READING') { readingMins += num; scoreC += pts; }
        });
      }

      const totalRounds = rBefore630 + r630to8 + r8to10 + r10to9p + rAfter9p;
      const total = entry ? Number(entry.totalPoints || 0) : 0;
      const { bookName, extraNote } = decodeBookAndNotes(entry?.notes);

      weeklyRunning += total;
      const isWeekEnd = d % 7 === 0 || d === daysInMonth;
      const weeklyScore = isWeekEnd ? weeklyRunning : null;
      if (isWeekEnd) weeklyRunning = 0;

      result.push({
        day: d,
        dateStr,
        dayLabel,
        hasEntry: Boolean(entry),
        scoreA,
        scoreB,
        scoreC,
        rBefore630,
        r630to8,
        r8to10,
        r10to9p,
        rAfter9p,
        totalRounds,
        readingMins,
        bookName,
        extraNote,
        total,
        weeklyScore,
      });
    }
    return result;
  }, [year, month, entryByDate, codeById]);

  const summary = useMemo(() => {
    const logged = rows.filter(r => r.hasEntry);
    const totalA = rows.reduce((s, r) => s + r.scoreA, 0);
    const totalB = rows.reduce((s, r) => s + r.scoreB, 0);
    const totalC = rows.reduce((s, r) => s + r.scoreC, 0);
    const grand = rows.reduce((s, r) => s + r.total, 0);
    const rounds = rows.reduce((s, r) => s + r.totalRounds, 0);
    const mangalaDays = rows.filter(r => r.scoreA > 0).length;
    const avg = logged.length > 0 ? grand / logged.length : 0;
    return { totalA, totalB, totalC, grand, rounds, mangalaDays, loggedDays: logged.length, avg };
  }, [rows]);

  // Calendar grid (Mon-first)
  const calendarCells = useMemo(() => {
    const first = new Date(year, month - 1, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const cells: Array<(typeof rows)[number] | null> = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    rows.forEach(r => cells.push(r));
    return cells;
  }, [year, month, rows]);

  const openDay = (iso: string) => {
    if (iso > today) return;
    navigate(`/dashboard?date=${iso}`);
  };

  const getHeatClass = (score: number, hasEntry: boolean) => {
    if (!hasEntry) return 'heat-empty';
    if (score >= 80) return 'heat-high';
    if (score >= 50) return 'heat-mid';
    if (score > 0) return 'heat-low';
    return 'heat-zero';
  };

  return (
    <div className="history-stack">
      {/* Header & Controls */}
      <div className="card chart-toolbar no-print">
        <div>
          <span className="section-tag">Bhakti Vriksha Monthly Record</span>
          <h2 style={{ margin: '0.15rem 0 0' }}>Sadhana Chart</h2>
        </div>

        <div className="toolbar-controls">
          <MonthCalendarPicker
            year={year}
            month={month}
            onChange={(y, m) => {
              setYear(y);
              setMonth(m);
            }}
          />

          <div className="view-toggle" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'calendar'}
              className={`view-toggle-btn ${viewMode === 'calendar' ? 'view-toggle-active' : ''}`}
              onClick={() => setViewMode('calendar')}
            >
              📅 Calendar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'chart'}
              className={`view-toggle-btn ${viewMode === 'chart' ? 'view-toggle-active' : ''}`}
              onClick={() => setViewMode('chart')}
            >
              📜 Chart Table
            </button>
          </div>

          <button
            type="button"
            className="btn btn-print"
            onClick={() => {
              setViewMode('chart');
              window.setTimeout(() => window.print(), 120);
            }}
          >
            🖨️ Print / PDF
          </button>
        </div>
      </div>

      {/* Monthly KPI Summary */}
      <div className="stats-ribbon no-print">
        <div className="stat-tile">
          <span className="stat-icon">✨</span>
          <span className="stat-label">Monthly Score</span>
          <strong className="stat-value">{summary.grand.toFixed(0)}</strong>
        </div>
        <div className="stat-tile">
          <span className="stat-icon">📊</span>
          <span className="stat-label">Daily Average</span>
          <strong className="stat-value">{summary.avg.toFixed(1)}</strong>
        </div>
        <div className="stat-tile">
          <span className="stat-icon">📿</span>
          <span className="stat-label">Total Rounds</span>
          <strong className="stat-value">{summary.rounds}</strong>
        </div>
        <div className="stat-tile">
          <span className="stat-icon">🪔</span>
          <span className="stat-label">Mangala Arati</span>
          <strong className="stat-value">{summary.mangalaDays}d</strong>
        </div>
      </div>

      {loading && <div className="loading-strip">Loading {MONTH_NAMES[month - 1]} {year}…</div>}

      {/* CALENDAR HEATMAP VIEW */}
      {viewMode === 'calendar' && (
        <div className="card no-print">
          <div className="heatmap-legend-bar">
            <span className="section-hint">Click any date to log or edit that day’s sadhana</span>
            <div className="legend-dots">
              <span><i className="leg-box heat-high" /> 80–100</span>
              <span><i className="leg-box heat-mid" /> 50–79</span>
              <span><i className="leg-box heat-low" /> 1–49</span>
              <span><i className="leg-box heat-empty" /> Not logged</span>
            </div>
          </div>

          <div className="month-cal-weekdays">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(w => (
              <div key={w}>{w}</div>
            ))}
          </div>

          <div className="month-cal-grid">
            {calendarCells.map((cell, idx) => {
              if (!cell) return <div key={`blank-${idx}`} className="month-cal-blank" />;
              const isFuture = cell.dateStr > today;
              const isToday = cell.dateStr === toLocalIsoDate(now);
              return (
                <button
                  key={cell.dateStr}
                  type="button"
                  disabled={isFuture}
                  onClick={() => openDay(cell.dateStr)}
                  className={[
                    'month-cal-cell',
                    getHeatClass(cell.total, cell.hasEntry),
                    isToday ? 'month-cal-today' : '',
                    isFuture ? 'month-cal-future' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="mc-top">
                    <span className="mc-day">{cell.day}</span>
                    {cell.scoreA > 0 && <span title="Mangala Arati">🪔</span>}
                  </div>
                  {cell.hasEntry ? (
                    <div className="mc-body">
                      <strong className="mc-score">{cell.total.toFixed(0)}</strong>
                      <span className="mc-rounds">📿 {cell.totalRounds}</span>
                    </div>
                  ) : (
                    <div className="mc-body mc-empty-label">{isFuture ? '' : 'Log'}</div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* PDF-STYLE MONTHLY SADHANA CHART TABLE */}
      {viewMode === 'chart' && (
        <div className="card print-chart-card">
          <div className="print-chart-header">
            <div>
              <h2>Sadhana Chart — {MONTH_NAMES[month - 1]} {year}</h2>
              <p className="chart-meta-line">
                <strong>Devotee:</strong> {user?.fullName || 'Member'} &nbsp;·&nbsp;
                <strong>Days Logged:</strong> {summary.loggedDays} &nbsp;·&nbsp;
                <strong>Grand Total:</strong> {summary.grand.toFixed(0)} pts
              </p>
            </div>
            <div className="chart-legend-box">
              <span>Mangala Arati = <strong>8</strong></span>
              <span>Chanting Max = <strong>72</strong></span>
              <span>Reading Max = <strong>20</strong></span>
              <span>Daily Max = <strong>100</strong></span>
            </div>
          </div>

          <div className="table-wrap">
            <table className="sadhana-chart-table">
              <thead>
                <tr>
                  <th rowSpan={2}>Date / Day</th>
                  <th rowSpan={2}>Mangala Arati<br /><small>A (×8)</small></th>
                  <th colSpan={6} style={{ textAlign: 'center' }}>No. of Rounds Chanted (Max 72)</th>
                  <th colSpan={2} style={{ textAlign: 'center' }}>Book Reading (Max 20)</th>
                  <th rowSpan={2}>Total<br /><small>A+B+C</small></th>
                  <th rowSpan={2}>Weekly<br /><small>Score</small></th>
                </tr>
                <tr>
                  <th>≤6:30<br /><small>×5</small></th>
                  <th>6:30–8<br /><small>×4</small></th>
                  <th>8–10<br /><small>×2</small></th>
                  <th>10–9p<br /><small>×1</small></th>
                  <th>&gt;9p<br /><small>×1</small></th>
                  <th>Score<br /><small>(B)</small></th>
                  <th>Book / Notes</th>
                  <th>Score<br /><small>(C)</small></th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r => {
                  const isFuture = r.dateStr > today;
                  return (
                    <tr
                      key={r.dateStr}
                      className={[
                        r.weeklyScore !== null ? 'week-row' : '',
                        !isFuture ? 'clickable-row' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() => !isFuture && openDay(r.dateStr)}
                      title={isFuture ? undefined : 'Click to edit this day'}
                    >
                      <td><strong>{r.dayLabel}</strong></td>
                      <td>{r.scoreA || '—'}</td>
                      <td>{r.rBefore630 || ''}</td>
                      <td>{r.r630to8 || ''}</td>
                      <td>{r.r8to10 || ''}</td>
                      <td>{r.r10to9p || ''}</td>
                      <td>{r.rAfter9p || ''}</td>
                      <td><strong>{r.scoreB || '—'}</strong></td>
                      <td className="book-col">
                        {r.bookName ? <strong>{r.bookName}</strong> : ''}
                        {r.bookName && r.extraNote ? ' · ' : ''}
                        {r.extraNote}
                        {!r.bookName && !r.extraNote ? '—' : ''}
                      </td>
                      <td>{r.scoreC || '—'}</td>
                      <td>
                        <span className={`score-pill ${r.total >= 80 ? 'score-pill-high' : ''}`}>
                          {r.total.toFixed(0)}
                        </span>
                      </td>
                      <td>
                        {r.weeklyScore !== null ? <strong>{r.weeklyScore.toFixed(0)}</strong> : ''}
                      </td>
                    </tr>
                  );
                })}
                <tr className="grand-total-row">
                  <td>Grand Total</td>
                  <td>{summary.totalA.toFixed(0)}</td>
                  <td colSpan={5} style={{ textAlign: 'center' }}>
                    {summary.rounds} total rounds
                  </td>
                  <td>{summary.totalB.toFixed(0)}</td>
                  <td>Avg: {summary.avg.toFixed(1)} / day</td>
                  <td>{summary.totalC.toFixed(0)}</td>
                  <td>{summary.grand.toFixed(0)}</td>
                  <td>{summary.grand.toFixed(0)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
