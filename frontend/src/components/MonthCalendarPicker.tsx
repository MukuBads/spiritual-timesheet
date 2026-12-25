import React, { useEffect, useRef, useState } from 'react';
import { MONTH_NAMES, MONTH_SHORT } from '../utils/sadhana';

interface MonthCalendarPickerProps {
  year: number;
  month: number; // 1-12
  onChange: (year: number, month: number) => void;
}

export const MonthCalendarPicker: React.FC<MonthCalendarPickerProps> = ({
  year,
  month,
  onChange,
}) => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const [open, setOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(year);
  const popRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPickerYear(year);
  }, [year]);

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

  const stepMonth = (delta: number) => {
    const d = new Date(year, month - 1 + delta, 1);
    const ny = d.getFullYear();
    const nm = d.getMonth() + 1;
    if (ny > currentYear || (ny === currentYear && nm > currentMonth)) return;
    onChange(ny, nm);
  };

  const canGoNext = year < currentYear || (year === currentYear && month < currentMonth);

  return (
    <div className="month-picker-wrap" ref={popRef}>
      <div className="month-picker-bar">
        <button
          type="button"
          className="cal-nav-btn"
          onClick={() => stepMonth(-1)}
          aria-label="Previous month"
        >
          ‹
        </button>
        <button
          type="button"
          className="month-picker-label"
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
        >
          📅 {MONTH_NAMES[month - 1]} {year} {open ? '▴' : '▾'}
        </button>
        <button
          type="button"
          className="cal-nav-btn"
          onClick={() => stepMonth(1)}
          disabled={!canGoNext}
          aria-label="Next month"
        >
          ›
        </button>
      </div>

      {open && (
        <div className="month-popover">
          <div className="cal-pop-header">
            <button
              type="button"
              className="cal-nav-btn"
              onClick={() => setPickerYear(y => y - 1)}
              aria-label="Previous year"
            >
              ‹
            </button>
            <strong>{pickerYear}</strong>
            <button
              type="button"
              className="cal-nav-btn"
              onClick={() => setPickerYear(y => Math.min(currentYear, y + 1))}
              disabled={pickerYear >= currentYear}
              aria-label="Next year"
            >
              ›
            </button>
          </div>

          <div className="month-grid">
            {MONTH_SHORT.map((label, idx) => {
              const mNum = idx + 1;
              const isFuture =
                pickerYear > currentYear || (pickerYear === currentYear && mNum > currentMonth);
              const isSelected = pickerYear === year && mNum === month;
              return (
                <button
                  key={label}
                  type="button"
                  disabled={isFuture}
                  className={`month-cell ${isSelected ? 'month-cell-active' : ''}`}
                  onClick={() => {
                    onChange(pickerYear, mNum);
                    setOpen(false);
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {(year !== currentYear || month !== currentMonth) && (
            <button
              type="button"
              className="chip-btn month-today-btn"
              onClick={() => {
                onChange(currentYear, currentMonth);
                setOpen(false);
              }}
            >
              Jump to {MONTH_SHORT[currentMonth - 1]} {currentYear}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
