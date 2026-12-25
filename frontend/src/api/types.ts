export type Role = 'MEMBER' | 'LEADER' | 'ADMIN';
export type ScoringType = 'PER_UNIT' | 'BOOLEAN' | 'TIME_BEFORE' | 'TIERED';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  groupId: string | null;
}

export interface GroupOption {
  id: string;
  name: string;
  description?: string;
}

export interface Activity {
  id: string;
  code: string;
  name: string;
  unit: string;
  scoringType: ScoringType;
  scoringConfig: Record<string, unknown>;
  maxPoints: number;
  active: boolean;
  displayOrder: number;
}

export interface EntryItemInput {
  activityId: string;
  numericValue?: number | null;
  booleanValue?: boolean | null;
  timeValue?: string | null;
}

export interface EntryView {
  id: string;
  userId: string;
  entryDate: string;
  totalPoints: number;
  notes?: string;
  items: Array<EntryItemInput & { pointsAwarded: number }>;
}

export interface MemberStats {
  currentStreak: number;
  longestStreak: number;
  weeklyPoints: number;
  monthlyPoints: number;
  totalEntries: number;
}
