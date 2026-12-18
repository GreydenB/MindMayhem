import { CATEGORIES, GAME_MAP } from './categories';
import {
  BrainProfile,
  CategoryScoreSummary,
  CognitiveCategory,
  GameMeta,
  GameSessionOutput,
  PlayRecord,
} from '../types/game';

export function tierScoreTarget(game: GameMeta, tier: number) {
  // Strategy games have bounded scores, so an optimal session can always advance.
  if (game.category === 'strategy') return Math.round(game.benchmarkScore * (.82 + Math.min(9, tier - 1) * .03));
  return game.benchmarkScore * (1 + (tier - 1) * 0.08) * 0.8;
}

export function evaluateNextTier(
  currentTier: number,
  output: GameSessionOutput,
  game: GameMeta
): { nextTier: number; delta: -1 | 0 | 1 } {
  if (output.accuracy >= 0.78 && output.score >= tierScoreTarget(game, currentTier)) {
    return { nextTier: currentTier + 1, delta: 1 };
  }
  if (output.accuracy < 0.45 && currentTier > 1) {
    return { nextTier: currentTier - 1, delta: -1 };
  }
  return { nextTier: currentTier, delta: 0 };
}

/**
 * Normalizes a raw game session output onto a 200-2000 Cognitive Performance Index (CPI) scale.
 * Playing and succeeding at higher persistent levels directly boosts your CPI and category score.
 */
export function computeGameCpi(
  output: GameSessionOutput,
  game: GameMeta,
  tierPlayed = 1
): number {
  const ratio = Math.max(0, output.score) / Math.max(1, game.benchmarkScore);
  const scoreComponent = 520 + 500 * Math.sqrt(ratio);
  const accuracyBonus = (output.accuracy - 0.7) * 310;
  const levelBonus = Math.min(160, (output.levelReached - 1) * 24);
  // Uncapped level bonus with gentle tapering above Lvl 10
  const effectiveLevels =
    tierPlayed <= 10 ? tierPlayed - 1 : 9 + Math.sqrt(tierPlayed - 10) * 1.5;
  const tierBonus = effectiveLevels * 62 * Math.max(0.25, output.accuracy);
  const speedBonus =
    output.avgResponseMs && output.avgResponseMs > 0
      ? Math.max(-80, Math.min(140, (1400 - output.avgResponseMs) * 0.1))
      : 0;

  const rawCpi = Math.round(
    scoreComponent + accuracyBonus + levelBonus + tierBonus + speedBonus
  );
  return Math.max(200, Math.min(2000, rawCpi));
}

export function cpiToBrainQuotient(cpi: number): number {
  const bq = Math.round(100 + ((cpi - 1000) / 250) * 15);
  return Math.max(65, Math.min(165, bq));
}

export function getTierLabel(cpi: number | null): string {
  if (cpi === null) return 'Uncalibrated';
  if (cpi >= 1650) return 'Principal Architect';
  if (cpi >= 1450) return 'Senior Tactician';
  if (cpi >= 1250) return 'Sharp Analyst';
  if (cpi >= 1050) return 'Steady Thinker';
  if (cpi >= 850) return 'Apprentice';
  return 'Warming Up';
}

function startOfDayTs(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function computeStreakDays(records: PlayRecord[]): number {
  if (records.length === 0) return 0;
  const uniqueDays = Array.from(new Set(records.map((r) => startOfDayTs(r.timestamp)))).sort(
    (a, b) => b - a
  );
  const today = startOfDayTs(Date.now());
  const oneDay = 86400000;
  if (uniqueDays[0] < today - oneDay) return 0;
  let streak = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    if (uniqueDays[i - 1] - uniqueDays[i] === oneDay) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function computeBrainProfile(records: PlayRecord[]): BrainProfile {
  const todayTs = startOfDayTs(Date.now());
  const todayPlays = records.filter((r) => r.timestamp >= todayTs).length;

  const categories = {} as Record<CognitiveCategory, CategoryScoreSummary>;

  for (const cat of CATEGORIES) {
    const catGames = Object.values(GAME_MAP).filter((g) => g.category === cat.id);
    const catRecords = records
      .filter((r) => r.category === cat.id)
      .sort((a, b) => a.timestamp - b.timestamp);

    if (catRecords.length === 0) {
      categories[cat.id] = {
        category: cat.id,
        cpi: null,
        gamesPlayed: 0,
        uniqueGamesPlayed: 0,
        totalGames: catGames.length,
        bestCpi: null,
        trend: 0,
      };
      continue;
    }

    const byGame = new Map<string, PlayRecord[]>();
    for (const r of catRecords) {
      const list = byGame.get(r.gameId) ?? [];
      list.push(r);
      byGame.set(r.gameId, list);
    }

    const perGameScores: number[] = [];
    for (const list of byGame.values()) {
      const recent = list.slice(-5);
      let weightSum = 0;
      let valSum = 0;
      recent.forEach((rec, idx) => {
        const w = idx + 1;
        weightSum += w;
        valSum += rec.cpi * w;
      });
      const recentAvg = valSum / weightSum;
      const best = Math.max(...list.map((x) => x.cpi));
      perGameScores.push(recentAvg * 0.7 + best * 0.3);
    }

    const catCpi = Math.round(
      perGameScores.reduce((a, b) => a + b, 0) / Math.max(1, perGameScores.length)
    );
    const bestCpi = Math.max(...catRecords.map((r) => r.cpi));
    const last = catRecords[catRecords.length - 1].cpi;
    const prev = catRecords.length > 1 ? catRecords[catRecords.length - 2].cpi : last;

    categories[cat.id] = {
      category: cat.id,
      cpi: catCpi,
      gamesPlayed: catRecords.length,
      uniqueGamesPlayed: byGame.size,
      totalGames: catGames.length,
      bestCpi,
      trend: last - prev,
    };
  }

  const rated = Object.values(categories).filter((c) => c.cpi !== null);
  const overallCpi =
    rated.length > 0
      ? Math.round(rated.reduce((sum, c) => sum + (c.cpi ?? 0), 0) / rated.length)
      : null;

  return {
    overallCpi,
    brainQuotient: overallCpi !== null ? cpiToBrainQuotient(overallCpi) : null,
    tierLabel: getTierLabel(overallCpi),
    ratedCategories: rated.length,
    totalPlays: records.length,
    todayPlays,
    streakDays: computeStreakDays(records),
    categories,
  };
}
