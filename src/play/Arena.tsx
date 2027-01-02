import { useEffect, useRef, useState, useReducer, type ReactNode, type CSSProperties } from 'react';
import type { GameProps } from '../types/game';
import { Run, type Rules } from './engine';
import { roundSpacing } from './pacing';
import { sound } from '../engine/sound';
import './arena.css';
type Keys = Record<string, string>;
export const pair: Keys = { arrowleft: '0', arrowright: '1' };
export const numbers: Keys = { '1': '0', '2': '1', '3': '2', '4': '3' };
export const compass: Keys = {
  arrowup: '0',
  arrowright: '1',
  arrowdown: '2',
  arrowleft: '3',
  w: '0',
  d: '1',
  s: '2',
  a: '3',
};
export function usePlay<S>(props: GameProps, rules: Rules<S>, keys: Keys = {}) {
  const { challenge, demo } = props;
  const replay = demo ?? challenge;
  const [run] = useState(() => {
    const instance = new Run(
      rules,
      replay?.seed ?? props.sessionSeed ?? crypto.getRandomValues(new Uint32Array(4)).join('-'),
      props.initialTier,
      replay?.events,
      challenge?.rulesVersion ?? props.dailyPracticeVersion,
      !replay && props.untimed,
      !!challenge || props.dailyPracticeVersion !== undefined,
    );
    // Resolve expired study windows before the first paint of a resumed session.
    if (replay) instance.advance(replay.elapsed);
    return instance;
  });
  const [, paint] = useReducer((x) => x + 1, 0);
  const start = useRef(performance.now() - (replay?.elapsed ?? 0));
  const done = useRef(false);
  const actions = useRef<import('./engine').PlayEvent[]>([]);
  const last = useRef({ round: -1, at: 0, time: replay?.events.at(-1)?.[0] ?? 0 });
  const tick = (input?: string) => {
    if (demo || done.current) return;
    const time = Math.max(0, Math.floor(performance.now() - start.current));
    const prev = run.flashAt;
    run.advance(time);
    if (input !== undefined && !run.result) {
      const fresh = run.round !== last.current.round;
      if (time <= last.current.time || (fresh && time - last.current.at < roundSpacing(props.gameId ?? ''))) return;
      last.current = { round: run.round, at: fresh ? time : last.current.at, time };
      run.action(time, input);
      challenge?.onAction([time, input], fresh);
      if (props.sessionSeed) {
        actions.current.push([time, input]);
        if (fresh) props.onRound?.(actions.current.slice());
      }
    }
    if (prev !== run.flashAt) {
      if (run.good && rules.chime) sound.accent(rules.chime);
      else if (run.good) sound.correct();
      else sound.wrong();
    }
    if (run.result) {
      done.current = true;
      props.onFinish(
        props.sessionSeed
          ? {
              ...run.result,
              proof: {
                seed: run.seed,
                elapsed: run.now,
                untimed: run.untimed,
                events: actions.current,
                reduced: props.sessionReduced === true,
              },
            }
          : run.result,
      );
      return;
    }
    paint();
  };
  const current = useRef({ tick, keys });
  current.current = { tick, keys };
  useEffect(() => {
    if (demo) return;
    const press = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target instanceof HTMLInputElement) return;
      const value = current.current.keys[e.key.toLowerCase()];
      if (typeof value !== 'string') return;
      e.preventDefault();
      if (!e.repeat) current.current.tick(value);
    };
    window.addEventListener('keydown', press);
    let id: number;
    function frame() {
      current.current.tick();
      if (!done.current)
        id = window.setTimeout(frame, Math.max(12, Math.min(80, run.due - run.now, run.remaining)));
    }
    // Untimed, input-only boards render when a decision changes the state.
    if (rules.duration || rules.alarm) frame();
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', press);
    };
  }, [run, demo]);
  return {
    run,
    s: run.state,
    clockStart: start.current,
    send: (input: string | number) => tick(String(input)),
  };
}
export function Arena<S>({
  run,
  children,
  prompt,
  status,
  theme = '',
  accent = '#ffdb96',
  showResponse = true,
}: {
  run: Run<S>;
  children: ReactNode;
  prompt: ReactNode;
  status?: ReactNode;
  theme?: string;
  accent?: string;
  showResponse?: boolean;
}) {
  return (
    <div className={'arena ' + theme} style={{ '--hue': accent } as CSSProperties}>
      <div className="arena-meter">
        {run.mistakesLeft !== undefined && (
          <span aria-live="polite">Mistakes left <b>{run.mistakesLeft}</b></span>
        )}
        {run.untimed && run.rules.rounds && (
          <span>Round <b>{run.roundNumber}/{run.rules.rounds}</b></span>
        )}
        {Number.isFinite(run.remaining) && (
          <span>
            Time <b>{(run.remaining / 1000).toFixed(1)}s</b>
          </span>
        )}
        {(status || run.allowance === undefined) && <span>
          {status ?? (
            <>
              Streak <b>{run.streak}</b>
            </>
          )}
        </span>}
        <span>
          Score <b>{Math.round(run.points)}</b>
        </span>
      </div>
      <div className="arena-prompt" role="status">
        {prompt}
      </div>
      <section className="arena-scene">{children}</section>
      {showResponse && (
        <div className="arena-response" aria-live="polite">
          {run.now - run.flashAt < 680 && (
            <span key={run.flashAt} data-ok={run.good}>
              {run.good ? '✓ ' : '× '}
              {run.feedback}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
export function Choices({
  labels,
  send,
  locked = false,
}: {
  labels: ReactNode[];
  send: (i: number) => void;
  locked?: boolean;
}) {
  return (
    <div className="choices">
      {labels.map((label, i) => (
        <button key={i} disabled={locked} onClick={() => send(i)}>
          {label}
        </button>
      ))}
    </div>
  );
}
