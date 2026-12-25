import { Activity, EntryItemInput } from '../api/types';

export const CHANTING_CAP = 72;
export const DAILY_MAX = 100;

export const DEVOTIONAL_BOOKS = [
  'Bhagavad-gītā',
  'Śrīmad-Bhāgavatam',
  'Caitanya-caritāmṛta',
  'Nectar of Devotion',
  'Kṛṣṇa Book',
  'Śrī Īśopaniṣad',
];

export const READING_MINUTE_OPTIONS = [0, 15, 30, 45, 60, 75, 90, 120];

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Local-timezone YYYY-MM-DD (safe during Brahma Muhurta 4:00 AM IST!) */
export function toLocalIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayIso(): string {
  return toLocalIsoDate(new Date());
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function isValidIsoDate(iso: string | null | undefined): iso is string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const d = parseIsoDate(iso);
  return toLocalIsoDate(d) === iso;
}

export function addDays(iso: string, delta: number): string {
  const d = parseIsoDate(iso);
  d.setDate(d.getDate() + delta);
  return toLocalIsoDate(d);
}

export function formatReadableDate(iso: string): string {
  const d = parseIsoDate(iso);
  return `${DAY_SHORT[d.getDay()]}, ${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export function getPerUnitRate(act: Activity): number {
  const cfg = act.scoringConfig || {};
  if (cfg.pointsPerUnit !== undefined) return Number(cfg.pointsPerUnit);
  const code = (act.code || '').toUpperCase();
  if (code === 'CHANTING_BEFORE_630') return 5;
  if (code === 'CHANTING_630_800') return 4;
  if (code === 'CHANTING_800_1000') return 2;
  if (code === 'CHANTING_1000_2100') return 1;
  if (code === 'CHANTING_AFTER_2100') return 1;
  return 1;
}

export function getShortSlotLabel(act: Activity): { title: string; badge: string } {
  const code = (act.code || '').toUpperCase();
  const rate = getPerUnitRate(act);
  if (code === 'CHANTING_BEFORE_630') return { title: 'Up to 6:30 AM', badge: `×${rate} / round` };
  if (code === 'CHANTING_630_800') return { title: '6:30 – 8:00 AM', badge: `×${rate} / round` };
  if (code === 'CHANTING_800_1000') return { title: '8:00 – 10:00 AM', badge: `×${rate} / round` };
  if (code === 'CHANTING_1000_2100') return { title: '10:00 AM – 9:00 PM', badge: `×${rate} / round` };
  if (code === 'CHANTING_AFTER_2100') return { title: 'After 9:00 PM', badge: `×${rate} / round` };
  return { title: act.name, badge: `×${rate} / ${act.unit}` };
}

export function scoreSingleActivity(act: Activity, input?: EntryItemInput): number {
  if (!input) return 0;
  const maxPts = Number(act.maxPoints ?? 0);
  const cfg = act.scoringConfig || {};

  if (act.scoringType === 'BOOLEAN') {
    if (!input.booleanValue) return 0;
    const pts = cfg.points !== undefined ? Number(cfg.points) : maxPts;
    return Math.min(pts, maxPts);
  }

  if (act.scoringType === 'PER_UNIT') {
    const val = Number(input.numericValue ?? 0);
    if (!Number.isFinite(val) || val <= 0) return 0;
    const rate = getPerUnitRate(act);
    return Math.min(Math.round(val * rate * 100) / 100, maxPts);
  }

  if (act.scoringType === 'TIERED') {
    const val = Number(input.numericValue ?? 0);
    if (!Number.isFinite(val) || val <= 0) return 0;
    const tiers = Array.isArray(cfg.tiers) ? (cfg.tiers as Array<{ min: number; points: number }>) : [];
    let best = 0;
    for (const t of tiers) {
      if (val >= Number(t.min) && Number(t.points) > best) {
        best = Number(t.points);
      }
    }
    return Math.min(best, maxPts);
  }

  if (act.scoringType === 'TIME_BEFORE') {
    if (!input.timeValue) return 0;
    const cutoff = String(cfg.cutoffTime || cfg.cutoff || '05:30');
    if (input.timeValue <= cutoff) {
      const pts = cfg.points !== undefined ? Number(cfg.points) : maxPts;
      return Math.min(pts, maxPts);
    }
    return 0;
  }

  return 0;
}

export interface LiveScoreBreakdown {
  scoreA: number;
  maxA: number;
  scoreB: number;
  rawScoreB: number;
  totalRounds: number;
  chantingCapped: boolean;
  scoreC: number;
  maxC: number;
  otherScore: number;
  total: number;
  perActivityRaw: Record<string, number>;
}

export function computeLiveBreakdown(
  activities: Activity[],
  values: Record<string, EntryItemInput>
): LiveScoreBreakdown {
  let scoreA = 0;
  let maxA = 8;
  let rawScoreB = 0;
  let totalRounds = 0;
  let scoreC = 0;
  let maxC = 20;
  let otherScore = 0;
  const perActivityRaw: Record<string, number> = {};

  for (const act of activities) {
    const input = values[act.id];
    const pts = scoreSingleActivity(act, input);
    perActivityRaw[act.id] = pts;
    const code = (act.code || '').toUpperCase();

    if (code === 'MANGALA_ARATI') {
      scoreA += pts;
      maxA = Number(act.maxPoints || 8);
    } else if (code.startsWith('CHANTING_')) {
      rawScoreB += pts;
      totalRounds += Math.max(0, Math.floor(Number(input?.numericValue || 0)));
    } else if (code === 'BOOK_READING') {
      scoreC += pts;
      maxC = Number(act.maxPoints || 20);
    } else {
      otherScore += pts;
    }
  }

  const scoreB = Math.min(rawScoreB, CHANTING_CAP);
  const total = Math.round((scoreA + scoreB + scoreC + otherScore) * 100) / 100;

  return {
    scoreA,
    maxA,
    scoreB,
    rawScoreB,
    totalRounds,
    chantingCapped: rawScoreB > CHANTING_CAP,
    scoreC,
    maxC,
    otherScore,
    total,
    perActivityRaw,
  };
}

/** Encode book name + optional note into the existing `notes` field (zero DB migration needed) */
export function encodeBookAndNotes(bookName: string, extraNote: string): string {
  const b = bookName.trim();
  const n = extraNote.trim();
  if (b && n) return `Book: ${b} | ${n}`;
  if (b) return `Book: ${b}`;
  return n;
}

/** Parse book name + optional note back out of `notes` */
export function decodeBookAndNotes(rawNotes?: string | null): { bookName: string; extraNote: string } {
  if (!rawNotes) return { bookName: '', extraNote: '' };
  const trimmed = rawNotes.trim();
  if (trimmed.startsWith('Book:')) {
    const rest = trimmed.slice(5).trim();
    const sepIdx = rest.indexOf('|');
    if (sepIdx >= 0) {
      return {
        bookName: rest.slice(0, sepIdx).trim(),
        extraNote: rest.slice(sepIdx + 1).trim(),
      };
    }
    return { bookName: rest, extraNote: '' };
  }
  return { bookName: '', extraNote: trimmed };
}

export function getEncouragement(score: number): string {
  if (score >= 100) return 'Pūrṇa Sadhana — 100/100! Jaya Śrīla Prabhupāda! 🪷';
  if (score >= 80) return 'Radiant Sadhana — inspiring devotion!';
  if (score >= 55) return 'Steady progress on the path of Bhakti';
  if (score > 0) return 'Every round & verse counts — keep going!';
  return 'Begin today’s devotional offering';
}
