import React, { useEffect, useRef } from 'react';

export interface WheelOption {
  value: number;
  label: string;
}

interface WheelPickerProps {
  options: WheelOption[];
  value: number;
  onChange: (value: number) => void;
  ariaLabel?: string;
  itemHeight?: number;
  visibleCount?: number;
}

export const WheelPicker: React.FC<WheelPickerProps> = ({
  options,
  value,
  onChange,
  ariaLabel,
  itemHeight = 36,
  visibleCount = 5,
}) => {
  const listRef = useRef<HTMLDivElement | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const isUserScrollingRef = useRef(false);

  const selectedIdx = Math.max(
    0,
    options.findIndex(o => o.value === value)
  );
  const padCount = Math.floor(visibleCount / 2);
  const containerHeight = itemHeight * visibleCount;

  // Sync scroll position when value changes externally (e.g., date change or +/- click)
  useEffect(() => {
    const el = listRef.current;
    if (!el || isUserScrollingRef.current) return;
    const targetTop = selectedIdx * itemHeight;
    if (Math.abs(el.scrollTop - targetTop) > 2) {
      el.scrollTo({ top: targetTop, behavior: 'smooth' });
    }
  }, [selectedIdx, itemHeight]);

  // Set initial position immediately on mount without smooth jump
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = selectedIdx * itemHeight;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;
    isUserScrollingRef.current = true;

    const rawIdx = Math.round(el.scrollTop / itemHeight);
    const clampedIdx = Math.max(0, Math.min(options.length - 1, rawIdx));
    const nextVal = options[clampedIdx]?.value;
    if (nextVal !== undefined && nextVal !== value) {
      onChange(nextVal);
    }

    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = window.setTimeout(() => {
      isUserScrollingRef.current = false;
    }, 140);
  };

  const selectIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(options.length - 1, idx));
    const nextVal = options[clamped]?.value;
    if (nextVal !== undefined && nextVal !== value) {
      onChange(nextVal);
    }
    listRef.current?.scrollTo({ top: clamped * itemHeight, behavior: 'smooth' });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      selectIndex(selectedIdx + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      selectIndex(selectedIdx - 1);
    }
  };

  return (
    <div
      className="wheel-shell"
      style={{ height: `${containerHeight}px` }}
      role="spinbutton"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuenow={value}
      aria-valuemin={options[0]?.value ?? 0}
      aria-valuemax={options[options.length - 1]?.value ?? 0}
      onKeyDown={handleKeyDown}
    >
      {/* Center selection highlight band */}
      <div
        className="wheel-highlight"
        style={{
          height: `${itemHeight}px`,
          top: `${padCount * itemHeight}px`,
        }}
      />
      {/* Top & bottom soft fade masks */}
      <div className="wheel-fade wheel-fade-top" />
      <div className="wheel-fade wheel-fade-bottom" />

      <div
        ref={listRef}
        className="wheel-scroller"
        onScroll={handleScroll}
        style={{ height: `${containerHeight}px` }}
      >
        <div style={{ height: `${padCount * itemHeight}px`, flexShrink: 0 }} />
        {options.map((opt, idx) => {
          const dist = Math.abs(idx - selectedIdx);
          const itemClass =
            dist === 0
              ? 'wheel-item wheel-item-active'
              : dist === 1
                ? 'wheel-item wheel-item-near'
                : 'wheel-item wheel-item-far';
          return (
            <button
              type="button"
              key={opt.value}
              className={itemClass}
              style={{ height: `${itemHeight}px` }}
              onClick={() => selectIndex(idx)}
              tabIndex={-1}
            >
              {opt.label}
            </button>
          );
        })}
        <div style={{ height: `${padCount * itemHeight}px`, flexShrink: 0 }} />
      </div>
    </div>
  );
};
