import type { GameSessionOutput } from '../types/game';
import { masteryTier } from '../engine/tiers.js';
export const CURRENT_RULES_VERSION = 10;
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
export type Replay = { rulesVersion?: number; seed: string; events: PlayEvent[]; elapsed: number; onAction: (e: PlayEvent) => void };
export type Rules<S> = {
  chime?: number;
  duration?: number;
  /** Fixed training rounds for games whose countdown is optional. */
  rounds?: number;
  init: (r: Run<S>) => S;
  act: (r: Run<S>, input: string) => void;
  alarm?: (r: Run<S>) => void;
  end?: (r: Run<S>) => void;
};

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
  result?: GameSessionOutput;
  constructor(
    readonly rules: Rules<S>,
    readonly seed: string,
    readonly tier: number,
    events: PlayEvent[] = [],
    readonly rulesVersion: number = CURRENT_RULES_VERSION,
    readonly untimed = false,
  ) {
    this.tier = masteryTier(tier);
    // Real-time simulations without a round limit must always keep their clock.
    this.untimed = untimed && (!rules.duration || !!rules.rounds);
    this.state = rules.init(this);
    for (const [time, input] of events) this.action(time, input);
  }
  rng(key = 'trial', index = this.round) {
    return random([this.seed, index, key].join('|'));
  }
  get level() {
    return this.tier;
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
      levelReached: this.tier + this.round,
      mistakes: this.attempts - this.correct,
      avgResponseMs: this.attempts ? Math.round(this.response / this.attempts) : undefined,
      summary,
      metrics: [{ label: 'Best streak', value: String(this.best) }],
      ...extra,
    };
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
    if (!this.result) this.rules.act(this, input);
  }
}
export function choice(input: string, n: number) {
  const i = Number(input);
  return String(i) === input && Number.isInteger(i) && i >= 0 && i < n ? i : -1;
}
