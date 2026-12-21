import { random, range } from './engine.js';
import { masteryTier } from '../engine/tiers.js';
import type { GameSessionOutput } from '../types/game';
// Index is the permanent studio sheet and frame. Append new portraits without reordering.
export const names = (
  'Luca Hazel Theo Mei Rosa Priya Leo Noor Kai Iris Jin Nia Hugo Yuna Leon Alma Marco Ruby Ken Mira Ezra Tessa Diego Jade Noah ' +
  'Mara Ben Ava Sam Beth Omar Olivia Felix Nina Luis Hana Dean Yasmin Rafi Sofia Jonas Zoe Milo Vera Adam Claire Nico Ana Simon Leila ' +
  'Denise Grant Ruth Hiro Amira Mateo Aya Ravi Julia Ellis Sara Louis Moana Ray Eve Deepa Clark Mina Pedro Grace Victor Ren Alice Carmen Stefan ' +
  'Arthur Ada Idris May Tomas Lila George Joy Allen Dora Bruno Pearl Manu Edith Frank Akira Salma Carlos June Esther Otto Flora Edgar Bo Joan'
).split(' ');
type Memory = { due: number; interval: number; confidence: number };
type Question = { face: number; reverse: boolean; options: number[] };
export type Album = {
  day: number;
  rev: number;
  study: number[];
  questions: Question[];
  index: number;
  correct: number;
  history: Record<number, Memory>;
  answer: number | null;
  tier?: number;
  result?: GameSessionOutput;
};
export function localDay(date = new Date(), zone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  return Date.UTC(get('year'), get('month') - 1, get('day')) / 86400000;
}
export function review(day: number, user: string, tier: number, last?: Album): Album {
  if (last && last.day >= day) return last;
  const a = random('album|' + day + '|' + user),
    history = last?.history ?? {},
    ids = a.shuffle(range(names.length));
  const known = ids.filter((i) => history[i]),
    due = known
      .filter((i) => history[i].due <= day)
      .sort((i, j) => history[i].confidence - history[j].confidence || history[i].due - history[j].due);
  // Album size grows independently of the permanent tier, even at mastery.
  tier = masteryTier(tier);
  const mastered = (last?.result?.accuracy ?? 0) >= 0.8;
  const capacity = Math.min(names.length, last ? last.questions.length + Number(mastered) : 6 + tier);
  const confidence = known.reduce((v, i) => v + history[i].confidence, 0) / Math.max(1, known.length);
  const newFaces = !known.length ? Math.ceil(capacity / 2)
    : !mastered && known.length >= capacity ? 0 : 1 + Math.floor(confidence * 3);
  const study = ids.filter((i) => !history[i]).slice(0, newFaces);
  const pool = [
    ...new Set([...study, ...due, ...known.sort((i, j) => history[i].due - history[j].due)]),
  ].slice(0, capacity);
  const trials = a.shuffle(pool);
  // Reserve 100 questions for a full face-to-name challenge with no repeats.
  const limit = pool.length === names.length ? names.length : Math.min(names.length - 1, capacity);
  if (trials.length < limit) trials.push(...a.shuffle(pool).slice(0, limit - trials.length));
  const full = trials.length === names.length;
  const questions = trials.map((face, i) => ({
    face,
    reverse: !full && i % 4 === 2,
    options: a.shuffle([face, ...a.shuffle(pool.filter((k) => k !== face)).slice(0, 3)]),
  }));
  return { day, tier, rev: (last?.rev ?? 0) + 1, study, questions, history, index: 0, answer: null, correct: 0 };
}
export function respond(album: Album, action: number, ms: number, untimed = false) {
  if (album.result) return album;
  const s = structuredClone(album),
    q = s.questions[s.index];
  if (s.study.length) {
    if (action !== -1) return album;
    s.study.shift();
  } else if (s.answer !== null) {
    if (action !== -1) return album;
    s.answer = null;
    s.index++;
    if (s.index === s.questions.length) {
      const accuracy = s.correct / s.index;
      s.result = {
        score: Math.round(1100 * accuracy),
        accuracy,
        levelReached: Object.keys(s.history).length,
        mistakes: s.index - s.correct,
        summary: s.correct === names.length && s.index === names.length
          ? 'You named all 100 people correctly! A new album opens at local midnight.'
          : s.correct + ' of ' + s.index + ' associations recalled. Your next session opens at local midnight.',
        metrics: [{ label: 'People met', value: String(Object.keys(s.history).length) }],
      };
    }
  } else {
    if (!q.options.includes(action)) return album;
    const ok = q.face === action,
      old = s.history[q.face],
      sure = ok && (untimed || ms <= 5200);
    const interval = sure ? Math.min(60, (old?.interval ?? 1) * 2) : 1;
    const confidence = sure ? Math.min(1, (old?.confidence ?? 0) + 0.34) : ok ? 0.22 : 0;
    // A second look on the same day cannot erase the first lapse.
    if (!old || old.due <= s.day || confidence < old.confidence)
      s.history[q.face] = { interval, confidence, due: s.day + interval };
    if (ok) s.correct++;
    s.answer = action;
  }
  s.rev++;
  return s;
}
