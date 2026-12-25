import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  DAY_SHORT,
  MONTH_NAMES,
  addDays,
  formatReadableDate,
  parseIsoDate,
  toLocalIsoDate,
  todayIso,
} from '../utils/sadhana';

interface DatePickerBarProps {
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  loggedDates?: Set<string>;
}

export const DatePickerBar: React.FC<DatePickerBarProps> = ({
  selectedDate,
  onSelectDate,
  loggedDates,
}) => {
  const today = todayIso();
  const [open, setOpen] = useState(false);
  const initDate = parseIsoDate(selectedDate);
  const [viewYear, setViewYear] = useState(initDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initDate.getMonth()); // 0-indexed
  const popRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const d = parseIsoDate(selectedDate);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  }, [selectedDate]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (popRef.current && !popRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  // 7-day quick strip ending today
  const recentDays = useMemo(() => {
    const arr: string[] = [];
    for (let i = 6; i >= 0; i--) {
      arr.push(addDays(today, -i));
    }
    return arr;
  }, [today]);

  // Build calendar cells (Mon-first grid)
  const calendarCells = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startOffset = (first.getDay() + 6) % 7; // Mon=0 .. Sun=6
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ iso: string | null; day: number | null }> = [];
    for (let i = 0; i < startOffset; i++) cells.push({ iso: null, day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        iso: toLocalIsoDate(new Date(viewYear, viewMonth, d)),
        day: d,
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const todayDate = parseIsoDate(today);
  const canGoNextMonth =
    viewYear < todayDate.getFullYear() ||
    (viewYear === todayDate.getFullYear() && viewMonth < todayDate.getMonth());

  return (
    <div className="date-bar-card" ref={popRef}>
      <div className="date-bar-top">
        <div className="date-bar-selected">
          <span className="date-eyebrow">Logging Sadhana For</span>
          <strong>{formatReadableDate(selectedDate)}</strong>
        </div>

        <div className="date-bar-actions">
          {selectedDate !== today && (
            <button
              type="button"
              className="chip-btn"
              onClick={() => onSelectDate(today)}
            >
              Jump to Today
            </button>
          )}
          <button
            type="button"
            className="calendar-trigger-btn"
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
          >
            📅 Choose Date {open ? '▴' : '▾'}
          </button>
        </div>
      </div>

      {/* 7-Day Quick Strip */}
      <div className="day-strip" role="tablist" aria-label="Last 7 days">
        {recentDays.map(iso => {
          const d = parseIsoDate(iso);
          const isSelected = iso === selectedDate;
          const isToday = iso === today;
          const hasEntry = loggedDates?.has(iso);
          return (
            <button
              key={iso}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`day-pill ${isSelected ? 'day-pill-active' : ''}`}
              onClick={() => onSelectDate(iso)}
            >
              <span className="day-pill-dow">{isToday ? 'Today' : DAY_SHORT[d.getDay()]}</span>
              <span className="day-pill-num">{d.getDate()}</span>
              <span className={`day-pill-dot ${hasEntry ? 'day-pill-dot-on' : ''}`} />
            </button>
          );
        })}
      </div>

      {/* Full Calendar Popover */}
      {open && (
        <div className="calendar-popover">
          <div className="cal-pop-header">
            <button type="button" className="cal-nav-btn" onClick={() => shiftMonth(-1)} aria-label="Previous month">
              ‹
            </button>
            <strong>
              {MONTH_NAMES[viewMonth]} {viewYear}
            </strong>
            <button
              type="button"
              className="cal-nav-btn"
              onClick={() => shiftMonth(1)}
              disabled={!canGoNextMonth}
              aria-label="Next month"
            >
              ›
            </button>
          </div>

          <div className="cal-weekdays">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(w => (
              <span key={w}>{w}</span>
            ))}
          </div>

          <div className="cal-grid">
            {calendarCells.map((cell, idx) => {
              if (!cell.iso || !cell.day) return <div key={`empty-${idx}`} />;
              const isFuture = cell.iso > today;
              const isSelected = cell.iso === selectedDate;
              const isToday = cell.iso === today;
              const hasEntry = loggedDates?.has(cell.iso);
              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={isFuture}
                  className={[
                    'cal-day-cell',
                    isSelected ? 'cal-day-selected' : '',
                    isToday ? 'cal-day-today' : '',
                    hasEntry ? 'cal-day-logged' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => {
                    onSelectDate(cell.iso!);
                    setOpen(false);
                  }}
                >
                  <span>{cell.day}</span>
                  {hasEntry && <i className="cal-dot" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
