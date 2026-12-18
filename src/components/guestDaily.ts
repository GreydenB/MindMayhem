import type { GameSessionOutput } from '../types/game';
import type { PlayEvent, Replay } from '../play/engine';
import { normalize, type Day, type Entry, type Outcome } from '../play/daily';

type Save = { seed: string; version: string; events: PlayEvent[]; elapsed: number; result?: Outcome };
const key = (entry: Entry) => 'forethought.daily.guest-play.' + entry.id;
const memory = new Map<string, Save>();

function read(entry: Entry): Save | undefined {
  let saved = memory.get(key(entry));
  try {
    const data = localStorage.getItem(key(entry));
    if (data) saved = JSON.parse(data);
  } catch {
    /* Session-only play when browser storage is disabled. */
  }
  if (
    saved &&
    saved.seed === entry.guestSeed &&
    // Completed results stand even when a rules update invalidates an unfinished input log.
    (saved.version === entry.version || !!saved.result) &&
    Array.isArray(saved.events) &&
    Number.isSafeInteger(saved.elapsed)
  )
    return saved;
}

// Only the anonymous lineup carries guest seeds. Guest results never enter
// a profile, the official attempts table, or the public standings.
export function withGuestProgress(day: Day): Day {
  return {
    ...day,
    slots: day.slots.map((entry) => {
      const saved = read(entry);
      return saved ? { ...entry, started: true, outcome: saved.result ?? null } : entry;
    }),
  };
}

export function guestAttempt(entry: Entry) {
  const seed = entry.guestSeed!;
  const previous = read(entry);
  if (previous?.result) return;
  const elapsed = previous?.elapsed ?? 0;
  const events = previous?.events.slice() ?? [];
  const origin = performance.now() - elapsed;
  function save(result?: GameSessionOutput) {
    const snapshot: Save = {
      seed,
      version: entry.version,
      events,
      elapsed: Math.max(events.at(-1)?.[0] ?? 0, Math.floor(performance.now() - origin)),
      result: result
        ? {
            raw: result.score,
            accuracy: result.accuracy,
            points: normalize({ ...entry, seed }, result),
            summary: result.summary,
          }
        : undefined,
    };
    if (read(entry)?.result) return;
    try {
      localStorage.setItem(key(entry), JSON.stringify(snapshot));
    } catch {
      memory.set(key(entry), snapshot);
    }
  }
  const challenge: Replay = {
    seed,
    elapsed,
    events: events.slice(),
    rulesVersion: Number(entry.version.split('.')[0]),
    onAction(event) {
      events.push(event);
      save();
    },
  };
  return { id: entry.id, challenge, flush: async (result?: GameSessionOutput) => save(result) };
}
