import type { AvatarId } from '../engine/avatars';

export type CognitiveCategory = 'reasoning' | 'speed' | 'memory' | 'attention' | 'flexibility' | 'strategy';

export interface CategoryMeta {
  id: CognitiveCategory;
  name: string;
  shortName: string;
  color: string;
  accentBg: string;
  description: string;
}

export type Proof =
  | { seed: string; challenge?: string; events: import('../play/engine').PlayEvent[]; elapsed: number; reduced?: boolean; untimed?: boolean }
  | { rev: number; day: number };
export interface GameSessionOutput {
  proof?: Proof;
  /** Authoritative unlock attached to a settled Expedition claim. */
  expeditionTier?: number;
  completed?: boolean;
  /** Raw game points earned during the session */
  score: number;
  /** 0..1 accuracy across trials/steps */
  accuracy: number;
  answers?: { correct: number; attempts: number };
  /** Highest level or round reached */
  levelReached: number;
  /** Optional average reaction time in ms */
  avgResponseMs?: number;
  /** Optional mistake count */
  mistakes?: number;
  /** Short human-readable summary shown on result screen */
  summary: string;
  /** Extra key-value metrics for the post-game breakdown */
  metrics?: Array<{ label: string; value: string }>;
}

export interface GameProps {
  gameId?: string;
  untimed?: boolean;
  sessionSeed?: string;
  sessionReduced?: boolean;
  onRound?: (events: import('../play/engine').PlayEvent[]) => void;
  challenge?: import('../play/engine').Replay;
  /** A read-only example at a fixed point in a tutorial. */
  demo?: Pick<import('../play/engine').Replay, 'seed' | 'events' | 'elapsed'>;
  /** Practice games must never open a persistent session. */
  practice?: boolean;
  dailyPracticeVersion?: number;
  player?: string;
  /** Persistent mastery tier (1..10) unlocked for this game */
  initialTier: number;
  onFinish: (result: GameSessionOutput) => void;
  onExit: () => void;
}

export interface GameMeta {
  id: string;
  title: string;
  category: CognitiveCategory;
  /** A game contributes to every listed category, and once overall. */
  secondary?: CognitiveCategory[];
  persistent?: boolean;
  cognitiveFocus: string;
  tagline: string;
  howToPlay: string[];
  controls: string;
  durationLabel: string;
  benchmarkScore: number;
  implemented: boolean;
}

export interface PlayRecord {
  id: string;
  gameId: string;
  category: CognitiveCategory;
  timestamp: number;
  rawScore: number;
  fcr: number;
  synced?: boolean;
  completed?: boolean;
  proof?: Proof;
  accuracy: number;
  levelReached: number;
  tierPlayed: number;
  avgResponseMs?: number;
  summary: string;
}

export interface UserProgress {
  tutorials?: string[];
  username: string | null;
  displayName: string | null;
  avatar: AvatarId;
  records: PlayRecord[];
  /** Per-game unlocked mastery tier (1..10) */
  gameTiers: Record<string, number>;
  practiceTiers?: Record<string, number>;
  soundEnabled: boolean;
  untimed: boolean;
  dailyGoal: number;
  preferences: CognitiveCategory[];
  training?: { day: number; ids: string[] };
  preferencesPending?: boolean;
}

export interface LeaderboardEntry {
  username: string;
  displayName: string;
  avatar: AvatarId;
  overallFcr: number | null;
  categoryFcr: Record<string, number | null>;
  totalPlays: number;
}
export interface CategoryScoreSummary {
  category: CognitiveCategory;
  fcr: number | null;
  gamesPlayed: number;
  uniqueGamesPlayed: number;
  totalGames: number;
}
export interface FcrProfile {
  overallFcr: number | null;
  totalPlays: number;
  todayPlays: number;
  streakDays: number;
  categories: Record<CognitiveCategory, CategoryScoreSummary>;
  games: Record<string, { fcr: number; weight: number; plays: number; best: number }>;
  history: { day: number; overall: number; categories: Record<string, number | null> }[];
}
