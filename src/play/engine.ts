import type { GameSessionOutput } from '../types/game';
import { masteryTier, MAX_TIER } from '../engine/tiers.js';
export const DAILY_PROGRESSION_VERSION = 12;
const DAILY_PACING_VERSION = 13;
export const ATTEMPT_ACCURACY_VERSION = 14;
export const CURRENT_RULES_VERSION = ATTEMPT_ACCURACY_VERSION;

// Round indices are zero-based. Timed games can keep playing at mastery.
export function dailyTier(index: number, rounds: number) {
  if (index <= 0) return 1;
  if (index >= rounds - 1) return MAX_TIER;
  // Longer timed sets group several questions at each intermediate tier.
  // The second question always moves up, and the last planned one starts mastery.
  if (rounds > MAX_TIER) return 2 + Math.floor((MAX_TIER - 2) * (index - 1) / (rounds - 2));
  return 1 + Math.round((MAX_TIER - 1) * index / (rounds - 1));
}
// One stream per round and purpose. Decorative draws never shift the puzzles.
export function random(seed: string) {
  let x = 2166136261;
  for (let i = 0; i < seed.length; i++) x = Math.imul(x ^ seed.charCodeAt(i), 16777619);
  function next() {
    let t = (x = (x + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  }
  function int(n: number) {
    if (!Number.isInteger(n) || n < 1 || n > 4294967296) throw RangeError('Invalid pool');
    const limit = Math.floor(4294967296 / n) * n;
    let v = next();
    while (v >= limit) v = next();
    return v % n;
  }
  function shuffle<T>(items: readonly T[]) {
    const a = [...items];
    for (let i = a.length - 1; i > 0; i--) {
      const j = int(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  return {
    int,
    shuffle,
    pick: <T>(a: readonly T[]) => a[int(a.length)],
    chance: (p: number) => next() / 4294967296 < p,
  };
}
export type Random = ReturnType<typeof random>;
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export type PlayEvent = [number, string];
export type Replay = { rulesVersion?: number; seed: string; events: PlayEvent[]; elapsed: number; onAction: (e: PlayEvent, newRound?: boolean) => void };
export type Rules<S> = {
  chime?: number;
  duration?: number;
  /** Fixed training rounds for games whose countdown is optional. */
  rounds?: number;
  /** Board that reaches mastery in Daily Five. Timed games can continue beyond it. */
  dailyRounds?: number;
  /** Some games play multiple actions or transfers for each scored round. */
  dailyIndex?: (r: Run<S>) => number;
  /** Approximate count of graded decisions in a multi-step training set. */
  decisions?: number;
  init: (r: Run<S>) => S;
  act: (r: Run<S>, input: string) => void;
  alarm?: (r: Run<S>) => void;
  end?: (r: Run<S>) => void;
};

export function mistakeAllowance(rules: Pick<Rules<unknown>, 'rounds' | 'decisions'>, tier: number) {
  const count = rules.decisions ?? rules.rounds;
  if (!count) return undefined;
  const standard = tier <= 2 ? 5 : tier <= 4 ? 4 : tier <= 7 ? 3 : 2;
  return Math.max(1, Math.round(standard * (count >= 20 ? 1 : count >= 12 ? 0.65 : 0.5)));
}

// Integer simulation clock. The server can replay timestamped inputs without React.
export class Run<S> {
  state: S;
  round = 0;
  warmup = 0;
  now = 0;
  since = 0;
  due = Infinity;
  correct = 0;
  attempts = 0;
  points = 0;
  streak = 0;
  best = 0;
  response = 0;
  feedback = '';
  good = false;
  flashAt = -1000;
  private ignoreUntil = 0;
  result?: GameSessionOutput;
  constructor(
    readonly rules: Rules<S>,
    readonly seed: string,
    readonly tier: number,
    events: PlayEvent[] = [],
    readonly rulesVersion: number = CURRENT_RULES_VERSION,
    readonly untimed = false,
    readonly daily = false,
  ) {
    this.tier = this.progressive ? 1 : masteryTier(tier);
    // Real-time simulations without a round limit must always keep their clock.
    this.untimed = !daily && untimed && (!rules.duration || !!rules.rounds);
    this.state = rules.init(this);
    for (const [time, input] of events) this.action(time, input);
  }
  rng(key = 'trial', index = this.round) {
    return random([this.seed, index, key].join('|'));
  }
  get progressive() {
    return this.daily && this.rulesVersion >= DAILY_PROGRESSION_VERSION;
  }
  get pacedDaily() {
    return this.daily && this.rulesVersion >= DAILY_PACING_VERSION && !!this.rules.duration;
  }
  get level(): number {
    if (!this.progressive) return this.tier;
    // Keep the same puzzle sequence for everyone. V12 timed games used training lengths.
    const rounds = this.rules.duration && !this.pacedDaily
      ? this.rules.rounds
      : this.rules.dailyRounds ?? this.rules.rounds;
    if (rounds) return dailyTier(this.rules.dailyIndex?.(this) ?? this.roundNumber - 1, rounds);
    // Power Grid and Equilibrium are continuous simulations with no discrete boards.
    if (this.rules.duration) return Math.min(MAX_TIER, 1 + Math.floor(MAX_TIER * this.now / this.rules.duration));
    return this.tier;
  }
  // One bounded countdown per activity. Harder prompts can get extra reading time.
  dailyWindow(original: number, opening: number, minimum: number, extra = 0) {
    if (!this.pacedDaily) return original;
    return Math.round(opening - (opening - minimum) * (this.level - 1) / (MAX_TIER - 1)) + extra;
  }
  get allowance() {
    return this.untimed ? mistakeAllowance(this.rules, this.tier) : undefined;
  }
  get mistakesLeft() {
    return this.allowance === undefined ? undefined : this.allowance - (this.attempts - this.correct);
  }
  get elapsed() {
    return this.now - this.since;
  }
  private get deadline() {
    return this.untimed ? Infinity : this.rules.duration ?? Infinity;
  }
  get remaining() {
    return this.deadline - this.now;
  }
  get roundNumber() {
    return Math.max(1, this.round + 1 - this.warmup);
  }
  wait(delay: number) {
    this.due = this.now + delay;
  }
  ready() {
    this.since = this.now;
    this.due = Infinity;
  }
  next() {
    if (this.untimed && this.rules.rounds && this.round - this.warmup + 1 >= this.rules.rounds) {
      this.endSession();
      return;
    }
    this.round++;
    this.ready();
    this.state = this.rules.init(this);
  }
  timeout(message: string) {
    this.judge(false, 0, message);
    // A tap in flight when the prompt expires must not answer the next one too.
    if (this.pacedDaily) this.ignoreUntil = this.now + 180;
    this.next();
  }
  flash(ok: boolean, message: string) {
    this.flashAt = this.now;
    this.feedback = message;
    this.good = ok;
  }
  judge(ok: boolean, points = 35, feedback?: string) {
    this.attempts++;
    this.response += this.elapsed;
    this.streak = ok ? this.streak + 1 : 0;
    if (ok) {
      this.correct++;
      this.points += Math.max(0, Math.round(points));
      this.best = Math.max(this.best, this.streak);
    }
    this.flash(ok, feedback ?? (ok ? 'Correct' : 'Miss'));
  }
  rapid(ok: boolean, base = 34, msg?: string) {
    const bonus = this.untimed ? 9 : Math.max(0, 18 - this.elapsed / 90);
    this.judge(ok, base + bonus + Math.min(12, this.streak * 2), msg);
  }
  finish(
    summary = this.correct + ' correct out of ' + this.attempts,
    extra: Partial<GameSessionOutput> = {},
  ) {
    this.result = {
      score: Math.round(this.points),
      accuracy: this.correct / Math.max(1, this.attempts),
      // Games with a different unit (e.g. building uptime) supply their own breakdown.
      answers: extra.accuracy === undefined ? { correct: this.correct, attempts: this.attempts } : undefined,
      levelReached: this.tier + this.round,
      mistakes: this.attempts - this.correct,
      avgResponseMs: this.attempts ? Math.round(this.response / this.attempts) : undefined,
      summary,
      metrics: [{ label: 'Best streak', value: String(this.best) }],
      ...extra,
    };
    if (this.progressive) this.result.levelReached = this.level;
    if (this.allowance !== undefined) {
      this.result.completed = (this.mistakesLeft ?? 0) >= 0;
      this.result.metrics = [...(this.result.metrics ?? []),
        { label: 'Mistakes allowed', value: String(this.allowance) }];
      if (!this.result.completed) this.result.summary = 'Mistake limit exceeded. ' + this.correct + ' correct.';
    }
  }
  private endSession() {
    this.rules.end?.(this);
    if (!this.result) this.finish(undefined, { levelReached: this.tier + Math.floor(this.correct / 8) });
  }
  advance(time: number) {
    if (this.result || !Number.isFinite(time)) return;
    const end = this.deadline,
      target = Math.max(this.now, Math.floor(time));
    while (!this.result && this.due <= target && this.due < end) {
      this.now = this.due;
      this.due = Infinity;
      this.rules.alarm?.(this);
      if (this.due <= this.now) throw Error('Non-advancing clock');
    }
    if (this.result) return;
    this.now = Math.min(target, end);
    if (target >= end) this.endSession();
  }
  action(time: number, input: string) {
    this.advance(time);
    if (!this.result && this.now >= this.ignoreUntil) this.rules.act(this, input);
    // Only submitted, graded actions spend an allowance. Editing a formation is free.
    if (!this.result && (this.mistakesLeft ?? 0) < 0) this.endSession();
  }
}
export function choice(input: string, n: number) {
  const i = Number(input);
  return String(i) === input && Number.isInteger(i) && i >= 0 && i < n ? i : -1;
}
