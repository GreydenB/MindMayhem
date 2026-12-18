export type CognitiveCategory = 'reasoning' | 'speed' | 'memory' | 'attention' | 'flexibility' | 'strategy';

export interface CategoryMeta {
  id: CognitiveCategory;
  name: string;
  shortName: string;
  color: string;
  accentBg: string;
  description: string;
}

export interface GameSessionOutput {
  /** Raw game points earned during the session */
  score: number;
  /** 0..1 accuracy across trials/steps */
  accuracy: number;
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
  challenge?: import('../play/engine').Replay;
  /** A read-only example at a fixed point in a tutorial. */
  demo?: Pick<import('../play/engine').Replay, 'seed' | 'events' | 'elapsed'>;
  /** Practice games must never open a persistent session. */
  practice?: boolean;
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
  /** Discovery and daily pools only. Records always use the primary category. */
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
  cpi: number;
  accuracy: number;
  levelReached: number;
  tierPlayed: number;
  avgResponseMs?: number;
  summary: string;
}

export interface UserProgress {
  username: string | null;
  displayName: string | null;
  records: PlayRecord[];
  /** Per-game unlocked mastery tier (1..10) */
  gameTiers: Record<string, number>;
  soundEnabled: boolean;
  dailyGoal: number;
}

export interface LeaderboardEntry {
  username: string;
  displayName: string;
  overallCpi: number | null;
  brainQuotient: number | null;
  categoryCpis: Record<string, number | null>;
  totalPlays: number;
  updatedAt: number;
}

export interface CategoryScoreSummary {
  category: CognitiveCategory;
  cpi: number | null;
  gamesPlayed: number;
  uniqueGamesPlayed: number;
  totalGames: number;
  bestCpi: number | null;
  trend: number;
}

export interface BrainProfile {
  overallCpi: number | null;
  brainQuotient: number | null;
  tierLabel: string;
  ratedCategories: number;
  totalPlays: number;
  todayPlays: number;
  streakDays: number;
  categories: Record<CognitiveCategory, CategoryScoreSummary>;
}
