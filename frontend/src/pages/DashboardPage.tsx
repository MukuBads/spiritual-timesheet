import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { Activity, EntryItemInput, EntryView, MemberStats } from '../api/types';
import { DatePickerBar } from '../components/DatePickerBar';
import { WheelOption, WheelPicker } from '../components/WheelPicker';
import {
  CHANTING_CAP,
  DAILY_MAX,
  DEVOTIONAL_BOOKS,
  READING_MINUTE_OPTIONS,
  computeLiveBreakdown,
  decodeBookAndNotes,
  encodeBookAndNotes,
  formatReadableDate,
  getEncouragement,
  getShortSlotLabel,
  isValidIsoDate,
  todayIso,
} from '../utils/sadhana';

const ROUND_OPTIONS: WheelOption[] = Array.from({ length: 65 }, (_, i) => ({
  value: i,
  label: String(i),
}));

const READING_OPTIONS: WheelOption[] = READING_MINUTE_OPTIONS.map(m => ({
  value: m,
  label: m === 0 ? '0 min' : m === 60 ? '60 min' : `${m} min`,
}));

export const DashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDate = (() => {
    const param = searchParams.get('date');
    const today = todayIso();
    if (isValidIsoDate(param) && param <= today) return param;
    return today;
  })();

  const [date, setDate] = useState<string>(initialDate);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [values, setValues] = useState<Record<string, EntryItemInput>>({});
  const [selectedBook, setSelectedBook] = useState<string>('');
  const [customBook, setCustomBook] = useState<string>('');
  const [extraNote, setExtraNote] = useState<string>('');
  const [stats, setStats] = useState<MemberStats | null>(null);
  const [loggedDates, setLoggedDates] = useState<Set<string>>(new Set());
  const [hasExistingEntry, setHasExistingEntry] = useState<boolean>(false);
  const [loadingEntry, setLoadingEntry] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadStats = () =>
    apiFetch<MemberStats>('/api/v1/entries/stats')
      .then(setStats)
      .catch(() => {});

  const loadLoggedDates = () => {
    const today = todayIso();
    const d = new Date();
    d.setDate(d.getDate() - 90);
    const from = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    apiFetch<{ content: EntryView[] }>(`/api/v1/entries?from=${from}&to=${today}&page=0&size=95`)
      .then(r => setLoggedDates(new Set(r.content.map(e => e.entryDate))))
      .catch(() => {});
  };

  useEffect(() => {
    apiFetch<Activity[]>('/api/v1/activities')
      .then(list => setActivities(list.filter(a => a.active)))
      .catch(() => setErr('Could not load sadhana activities. Please refresh.'));
    loadStats();
    loadLoggedDates();
  }, []);

  // Load saved entry whenever selected date changes
  useEffect(() => {
    let cancelled = false;
    setLoadingEntry(true);
    setMsg('');
    setErr('');

    apiFetch<{ content: EntryView[] }>(`/api/v1/entries?from=${date}&to=${date}&page=0&size=1`)
      .then(res => {
        if (cancelled) return;
        const existing = res.content?.[0];
        if (existing) {
          setHasExistingEntry(true);
          const nextVals: Record<string, EntryItemInput> = {};
          existing.items.forEach(item => {
            nextVals[item.activityId] = {
              activityId: item.activityId,
              numericValue: item.numericValue ?? null,
              booleanValue: item.booleanValue ?? null,
              timeValue: item.timeValue ?? null,
            };
          });
          setValues(nextVals);

          const { bookName, extraNote: parsedNote } = decodeBookAndNotes(existing.notes);
          if (bookName && DEVOTIONAL_BOOKS.includes(bookName)) {
            setSelectedBook(bookName);
            setCustomBook('');
          } else if (bookName) {
            setSelectedBook('OTHER');
            setCustomBook(bookName);
          } else {
            setSelectedBook('');
            setCustomBook('');
          }
          setExtraNote(parsedNote);
        } else {
          setHasExistingEntry(false);
          setValues({});
          setSelectedBook('');
          setCustomBook('');
          setExtraNote('');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setHasExistingEntry(false);
          setValues({});
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingEntry(false);
      });

    return () => {
      cancelled = true;
    };
  }, [date]);

  const handleDateChange = (nextIso: string) => {
    setDate(nextIso);
    setSearchParams(nextIso === todayIso() ? {} : { date: nextIso }, { replace: true });
  };

  // Partition activities cleanly into Sections A, B, C, and any custom admin activities
  const { mangalaActivity, chantingActivities, readingActivity, otherActivities } = useMemo(() => {
    let mangala: Activity | undefined;
    const chanting: Activity[] = [];
    let reading: Activity | undefined;
    const other: Activity[] = [];

    for (const a of activities) {
      const code = (a.code || '').toUpperCase();
      if (code === 'MANGALA_ARATI') mangala = a;
      else if (code.startsWith('CHANTING_')) chanting.push(a);
      else if (code === 'BOOK_READING') reading = a;
      else other.push(a);
    }
    return {
      mangalaActivity: mangala,
      chantingActivities: chanting,
      readingActivity: reading,
      otherActivities: other,
    };
  }, [activities]);

  const live = useMemo(() => computeLiveBreakdown(activities, values), [activities, values]);

  const setNumeric = (activityId: string, val: number) => {
    const clean = Math.max(0, Math.floor(val));
    setValues(prev => ({
      ...prev,
      [activityId]: { activityId, numericValue: clean },
    }));
  };

  const setBoolean = (activityId: string, checked: boolean) => {
    setValues(prev => ({
      ...prev,
      [activityId]: { activityId, booleanValue: checked },
    }));
  };

  const setTime = (activityId: string, timeStr: string) => {
    setValues(prev => ({
      ...prev,
      [activityId]: { activityId, timeValue: timeStr || null },
    }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');

    if (activities.length === 0) {
      setErr('No activities configured yet. Ask your Admin to add sadhana activities.');
      return;
    }

    if (date > todayIso()) {
      setErr('Cannot log sadhana for a future date.');
      return;
    }

    const effectiveBook = selectedBook === 'OTHER' ? customBook.trim() : selectedBook;
    const combinedNotes = encodeBookAndNotes(effectiveBook, extraNote);
    if (combinedNotes.length > 500) {
      setErr('Notes cannot exceed 500 characters.');
      return;
    }

    const items: EntryItemInput[] = activities.map(a => {
      const cur = values[a.id];
      if (a.scoringType === 'BOOLEAN') {
        return { activityId: a.id, booleanValue: Boolean(cur?.booleanValue) };
      }
      if (a.scoringType === 'TIME_BEFORE') {
        return { activityId: a.id, timeValue: cur?.timeValue || null };
      }
      const num = cur?.numericValue != null ? Math.max(0, Math.floor(Number(cur.numericValue))) : 0;
      return { activityId: a.id, numericValue: num };
    });

    setSaving(true);
    try {
      const saved = await apiFetch<EntryView>('/api/v1/entries', {
        method: 'POST',
        body: JSON.stringify({ entryDate: date, notes: combinedNotes, items }),
      });
      setHasExistingEntry(true);
      setLoggedDates(prev => new Set(prev).add(date));
      setMsg(`Hare Krishna! Sadhana saved for ${formatReadableDate(date)} — ${saved.totalPoints} / ${DAILY_MAX} pts`);
      loadStats();
    } catch (error: any) {
      setErr(error?.message || 'Could not save your sadhana entry. Please check your inputs.');
    } finally {
      setSaving(false);
    }
  };

  // SVG Ring math
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringProgress = Math.min(1, live.total / DAILY_MAX);
  const ringDashOffset = ringCircumference * (1 - ringProgress);
  const ringColor = live.total >= 80 ? '#1e7e5b' : live.total >= 50 ? '#d96b27' : '#d4a338';

  const readingMinutes = readingActivity
    ? Math.max(0, Math.floor(Number(values[readingActivity.id]?.numericValue || 0)))
    : 0;

  return (
    <div className="dashboard-stack">
      {/* Top Devotee Stats Ribbon */}
      {stats && (
        <div className="stats-ribbon">
          <div className="stat-tile">
            <span className="stat-icon">🔥</span>
            <span className="stat-label">Current Streak</span>
            <strong className="stat-value">{stats.currentStreak}d</strong>
          </div>
          <div className="stat-tile">
            <span className="stat-icon">🏆</span>
            <span className="stat-label">Best Streak</span>
            <strong className="stat-value">{stats.longestStreak}d</strong>
          </div>
          <div className="stat-tile">
            <span className="stat-icon">📿</span>
            <span className="stat-label">7-Day Score</span>
            <strong className="stat-value">{Number(stats.weeklyPoints).toFixed(0)}</strong>
          </div>
          <div className="stat-tile">
            <span className="stat-icon">🪷</span>
            <span className="stat-label">30-Day Score</span>
            <strong className="stat-value">{Number(stats.monthlyPoints).toFixed(0)}</strong>
          </div>
        </div>
      )}

      {/* Interactive Date Picker Bar (7-day strip + Calendar Popover) */}
      <DatePickerBar
        selectedDate={date}
        onSelectDate={handleDateChange}
        loggedDates={loggedDates}
      />

      {/* Sticky Live Scoreboard */}
      <div className="live-scoreboard">
        <div className="score-ring-wrap">
          <svg width="100" height="100" viewBox="0 0 100 100" className="score-ring-svg">
            <circle cx="50" cy="50" r={ringRadius} className="score-ring-bg" />
            <circle
              cx="50"
              cy="50"
              r={ringRadius}
              className="score-ring-fg"
              style={{
                stroke: ringColor,
                strokeDasharray: ringCircumference,
                strokeDashoffset: ringDashOffset,
              }}
            />
          </svg>
          <div className="score-ring-center">
            <span className="score-ring-num">{Math.round(live.total)}</span>
            <span className="score-ring-max">/ {DAILY_MAX}</span>
          </div>
        </div>

        <div className="scoreboard-details">
          <div className="scoreboard-title-row">
            <span className="scoreboard-caption">{getEncouragement(live.total)}</span>
            {hasExistingEntry && <span className="saved-badge">✓ Saved Entry</span>}
          </div>

          <div className="breakdown-pills">
            <div className={`b-pill ${live.scoreA > 0 ? 'b-pill-lit' : ''}`}>
              <span>A · Mangala Arati</span>
              <strong>{live.scoreA} / {live.maxA}</strong>
            </div>
            <div className={`b-pill ${live.scoreB > 0 ? 'b-pill-lit' : ''}`}>
              <span>B · Japa ({live.totalRounds} rds)</span>
              <strong>
                {live.scoreB} / {CHANTING_CAP}
                {live.chantingCapped && <em className="cap-tag"> MAX</em>}
              </strong>
            </div>
            <div className={`b-pill ${live.scoreC > 0 ? 'b-pill-lit' : ''}`}>
              <span>C · Reading</span>
              <strong>{live.scoreC} / {live.maxC}</strong>
            </div>
          </div>
        </div>
      </div>

      {msg && <div className="success">{msg}</div>}
      {err && <div className="error">{err}</div>}
      {loadingEntry && <div className="loading-strip">Loading sadhana for {formatReadableDate(date)}…</div>}

      <form onSubmit={submit} className="sadhana-form">
        {/* SECTION A: Mangala Arati + Watering Tulasi Maa */}
        {mangalaActivity && (
          <section className="card section-card">
            <div className="section-header">
              <div>
                <span className="section-tag">Section A · Morning Program</span>
                <h3>Mangala Arati &amp; Tulasi Seva</h3>
              </div>
              <span className={`live-pts-badge ${live.scoreA > 0 ? 'live-pts-badge-on' : ''}`}>
                +{live.scoreA} / {live.maxA} pts
              </span>
            </div>

            <button
              type="button"
              className={`toggle-hero-card ${values[mangalaActivity.id]?.booleanValue ? 'toggle-hero-on' : ''}`}
              onClick={() =>
                setBoolean(mangalaActivity.id, !values[mangalaActivity.id]?.booleanValue)
              }
            >
              <div className="toggle-hero-left">
                <span className="toggle-hero-emoji">🪔</span>
                <div>
                  <strong>{mangalaActivity.name}</strong>
                  <p>Tap to mark attended before sunrise (+{mangalaActivity.maxPoints} pts)</p>
                </div>
              </div>
              <div className="toggle-switch-track" aria-hidden="true">
                <span className="toggle-switch-thumb" />
              </div>
            </button>
          </section>
        )}

        {/* SECTION B: Japa Rounds with iPhone-Style Wheel Pickers */}
        {chantingActivities.length > 0 && (
          <section className="card section-card">
            <div className="section-header">
              <div>
                <span className="section-tag">Section B · Holy Name Chanting</span>
                <h3>Mala Japa Rounds (Whole Numbers)</h3>
                <p className="section-hint">
                  Scroll or tap each time slot like an alarm wheel · Combined daily cap: {CHANTING_CAP} pts
                </p>
              </div>
              <div className="chanting-header-right">
                <span className="rounds-total-pill">📿 {live.totalRounds} Rounds</span>
                <span className={`live-pts-badge ${live.scoreB > 0 ? 'live-pts-badge-on' : ''}`}>
                  +{live.scoreB} / {CHANTING_CAP} pts
                </span>
              </div>
            </div>

            {/* Combined 72-pt progress bar */}
            <div className="cap-progress-wrap">
              <div
                className="cap-progress-fill"
                style={{ width: `${Math.min(100, (live.scoreB / CHANTING_CAP) * 100)}%` }}
              />
            </div>
            {live.chantingCapped && (
              <div className="cap-note">
                ✨ Raw chanting score is {live.rawScoreB} pts — capped at maximum {CHANTING_CAP} pts for the day!
              </div>
            )}

            <div className="japa-wheel-grid">
              {chantingActivities.map(act => {
                const rounds = Math.max(0, Math.floor(Number(values[act.id]?.numericValue || 0)));
                const slotPts = live.perActivityRaw[act.id] || 0;
                const { title, badge } = getShortSlotLabel(act);
                return (
                  <div
                    key={act.id}
                    className={`japa-slot-card ${rounds > 0 ? 'japa-slot-active' : ''}`}
                  >
                    <div className="japa-slot-head">
                      <span className="japa-slot-title">{title}</span>
                      <span className="japa-rate-tag">{badge}</span>
                    </div>

                    <WheelPicker
                      options={ROUND_OPTIONS}
                      value={rounds}
                      onChange={val => setNumeric(act.id, val)}
                      ariaLabel={`${title} rounds`}
                      itemHeight={34}
                      visibleCount={5}
                    />

                    <div className="japa-slot-foot">
                      <button
                        type="button"
                        className="stepper-btn"
                        disabled={rounds <= 0}
                        onClick={() => setNumeric(act.id, rounds - 1)}
                        aria-label={`Decrease ${title}`}
                      >
                        −
                      </button>
                      <span className={`slot-pts-readout ${slotPts > 0 ? 'slot-pts-lit' : ''}`}>
                        {rounds > 0 ? `+${slotPts} pts` : '0 pts'}
                      </span>
                      <button
                        type="button"
                        className="stepper-btn"
                        disabled={rounds >= 64}
                        onClick={() => setNumeric(act.id, rounds + 1)}
                        aria-label={`Increase ${title}`}
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* SECTION C: Book Reading */}
        {readingActivity && (
          <section className="card section-card">
            <div className="section-header">
              <div>
                <span className="section-tag">Section C · Śrīla Prabhupāda Books</span>
                <h3>Book Reading</h3>
                <p className="section-hint">15m = 5 pts · 30m = 10 pts · 45m = 15 pts · 60m+ = 20 pts</p>
              </div>
              <span className={`live-pts-badge ${live.scoreC > 0 ? 'live-pts-badge-on' : ''}`}>
                +{live.scoreC} / {live.maxC} pts
              </span>
            </div>

            <div className="reading-layout">
              <div className="reading-wheel-box">
                <div className="japa-slot-head">
                  <span className="japa-slot-title">Reading Duration</span>
                  <span className="japa-rate-tag">Max {readingActivity.maxPoints} pts</span>
                </div>
                <WheelPicker
                  options={READING_OPTIONS}
                  value={READING_MINUTE_OPTIONS.includes(readingMinutes) ? readingMinutes : 0}
                  onChange={val => setNumeric(readingActivity.id, val)}
                  ariaLabel="Book reading minutes"
                  itemHeight={36}
                  visibleCount={5}
                />
              </div>

              <div className="reading-meta-box">
                <div className="field-heading">
                  <span>Book Read</span>
                  <em className="optional-tag">Optional · 1-tap select</em>
                </div>
                <div className="book-pills">
                  {DEVOTIONAL_BOOKS.map(book => (
                    <button
                      key={book}
                      type="button"
                      className={`book-pill ${selectedBook === book ? 'book-pill-active' : ''}`}
                      onClick={() =>
                        setSelectedBook(prev => (prev === book ? '' : book))
                      }
                    >
                      📖 {book}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`book-pill ${selectedBook === 'OTHER' ? 'book-pill-active' : ''}`}
                    onClick={() =>
                      setSelectedBook(prev => (prev === 'OTHER' ? '' : 'OTHER'))
                    }
                  >
                    ✏️ Other
                  </button>
                </div>

                {selectedBook === 'OTHER' && (
                  <input
                    type="text"
                    placeholder="Enter book title (e.g., Teachings of Lord Caitanya)"
                    value={customBook}
                    maxLength={120}
                    onChange={e => setCustomBook(e.target.value)}
                    style={{ marginTop: '0.65rem' }}
                  />
                )}

                <div className="field-heading" style={{ marginTop: '1rem' }}>
                  <span>Reflections / Notes</span>
                  <em className="optional-tag">Optional</em>
                </div>
                <textarea
                  rows={2}
                  maxLength={350}
                  placeholder="Any realization, chapter read, or seva note…"
                  value={extraNote}
                  onChange={e => setExtraNote(e.target.value)}
                />
              </div>
            </div>
          </section>
        )}

        {/* Dynamic fallback for any additional Admin-created activities */}
        {otherActivities.length > 0 && (
          <section className="card section-card">
            <div className="section-header">
              <div>
                <span className="section-tag">Additional Activities</span>
                <h3>Extra Tracked Sadhana</h3>
              </div>
            </div>
            {otherActivities.map(a => (
              <label key={a.id}>
                {a.name} ({a.unit}, max {a.maxPoints} pts)
                {a.scoringType === 'BOOLEAN' ? (
                  <input
                    type="checkbox"
                    checked={Boolean(values[a.id]?.booleanValue)}
                    style={{ width: 'auto', marginLeft: 10 }}
                    onChange={e => setBoolean(a.id, e.target.checked)}
                  />
                ) : a.scoringType === 'TIME_BEFORE' ? (
                  <input
                    type="time"
                    value={values[a.id]?.timeValue || ''}
                    onChange={e => setTime(a.id, e.target.value)}
                  />
                ) : (
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={values[a.id]?.numericValue ?? ''}
                    onChange={e =>
                      setNumeric(a.id, e.target.value ? Number(e.target.value) : 0)
                    }
                  />
                )}
              </label>
            ))}
          </section>
        )}

        {/* Save Bar */}
        <div className="save-bar">
          <div className="save-bar-summary">
            <span>{formatReadableDate(date)}</span>
            <strong>
              {Math.round(live.total)} / {DAILY_MAX} pts · {live.totalRounds} rounds
            </strong>
          </div>
          <button className="btn btn-save-main" type="submit" disabled={saving}>
            {saving
              ? 'Saving Offering…'
              : hasExistingEntry
                ? `Update Sadhana (${Math.round(live.total)} pts)`
                : `Save Sadhana (${Math.round(live.total)} pts)`}
          </button>
        </div>
      </form>
    </div>
  );
};
