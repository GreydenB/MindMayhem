import { Run, type Rules, type PlayEvent } from '../src/play/engine.js';
import { roundSpacing } from '../src/play/pacing.js';
import { digest } from './_auth.js';

export type Receipt = { token: string; count: number; hash: string; at: number };
export function receipt(events: PlayEvent[], now: number): Receipt {
  return { token: crypto.randomUUID(), count: events.length, hash: digest(JSON.stringify(events)), at: now };
}

// Bind each server challenge to the exact saved prefix. The rules engine,
// rather than a field from the client, determines where each round starts.
export function verifyReplay(
  game: string, rules: Rules<any>, seed: string, tier: number, events: PlayEvent[],
  elapsed: number, mode: { daily?: boolean; version?: number; untimed?: boolean; personal?: boolean },
  previous: Receipt, now: number,
) {
  if (!Array.isArray(events) || events.length > (mode.daily ? 12000 : 5000) ||
      !Number.isSafeInteger(elapsed) || elapsed < 0 || elapsed > 7 * 86400000 ||
      events.length < previous.count || digest(JSON.stringify(events.slice(0, previous.count))) !== previous.hash)
    return;
  try {
    const run = new Run(rules, seed, tier, [], mode.version, mode.untimed, mode.daily);
    const spacing = roundSpacing(game);
    let time = 0, lastRound = -1, roundAt = 0, newRounds = 0;
    for (const [i, event] of events.entries()) {
      if (!Array.isArray(event) || event.length !== 2) return;
      const [at, input] = event;
      if (!Number.isSafeInteger(at) || at <= time || at > elapsed ||
          typeof input !== 'string' || input.length > (mode.daily ? 36 : 512)) return;
      time = at;
      run.advance(at);
      if (run.result) return;
      if (lastRound !== run.round) {
        if (time - roundAt < spacing) return;
        if (i >= previous.count) {
          newRounds++;
          if (!mode.personal && (newRounds > 1 || now - previous.at < 30)) return;
        }
        lastRound = run.round;
        roundAt = time;
      }
      run.action(at, input);
    }
    run.advance(elapsed);
    return { run, newRounds };
  } catch {
    return;
  }
}
