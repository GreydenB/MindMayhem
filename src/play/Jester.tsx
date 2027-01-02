import type { GameProps } from '../types/game';
import { Arena, usePlay, compass } from './Arena';
import { range } from './engine';
import { rules, guards, at, destination, stepMs } from './rules/Jester';
import { Arch, Chessman, CourtKey, Pillar, trail } from './art/Court';
import './Jester.css';
import { memo, useRef, useLayoutEffect, type ReactNode } from 'react';
import { brass, carve, midnight, porcelain } from './art/carve';
export const Fool = memo(function Fool() {
  const { sweep, gem, line } = carve(0.17, 0.12, 45);
  const rose = ['#ffe292', '#ff8a74', '#f44069', '#bc2660', '#81204b'] as const;
  const sea = ['#dafff3', '#73fce3', '#22cfc2', '#1c86ae', '#253b74'] as const;
  return (
    <svg viewBox="-40 -3 80 96">
      <ellipse cy="86" rx="26" ry="4" fill="#18143266" />
      {[-1, 1].map((k) => (
        <g key={k}>
          {line('#302346', 7, [k * 8, 63, 1], [k * 12, 81, 1], [k * 17, 83, 3])}
          {gem([k * 17, 82, 4], 7, 4, brass, 6)}
          {sweep(
            [
              [46, 7, 8, k * 10],
              [58, 6, 9, k * 26],
            ],
            k > 0 ? rose : sea,
            6,
          )}
          {gem([k * 30, 60, 2], 5, 5, porcelain, 6)}
        </g>
      ))}
      {sweep(
        [
          [40, 17, 15],
          [54, 13, 14],
          [71, 23, 19],
        ],
        rose,
        8,
      )}
      <path d="M-13 48L2 58 -8 74 8 74 16 53 8 49Z" fill="#55e3cd" />
      {sweep(
        [
          [40, 19, 13],
          [46, 21, 18],
          [51, 14, 16],
        ],
        brass,
      )}
      {gem([0, 30, 0], 20, 17, midnight)}
      {[-1, 1].map((k) => (
        <g key={k}>
          {line('#fff5c1', 3, [k * 7, 30, 20], [k * 7, 34, 20])}
          {sweep(
            [
              [6, 3, 4, k * 32],
              [10, 9, 9, k * 20],
              [19, 13, 13, k * 12],
              [24, 10, 12, k * 10],
            ],
            k > 0 ? rose : sea,
            6,
          )}
          {gem([k * 32, 8, 0], 5, 5, brass, 6)}
        </g>
      ))}
      {sweep(
        [
          [1, 2, 3, 0, 1],
          [14, 12, 12, 0, 10],
          [22, 13, 11, 0, 11],
        ],
        rose,
        6,
      )}
      {gem([0, 2, 1], 4, 4, brass, 6)}
      {sweep(
        [
          [20, 23, 24],
          [25, 22, 22],
        ],
        brass,
      )}
    </svg>
  );
});
type MotionProps = {
  from: number;
  to: number;
  n: number;
  start?: number;
  halfway: boolean;
  children: ReactNode;
};

// The SVG group slides in board coordinates, even if the viewport resizes.
// Align every animation with the simulation, including a resumed daily step.
function Slide({ from, to, n, start, halfway, children }: MotionProps) {
  const ref = useRef<SVGGElement>(null);
  const x = (from % n) * 60 + 30,
    y = Math.floor(from / n) * 60 + 30;
  const dx = (to % n) * 60 + 30 - x,
    dy = Math.floor(to / n) * 60 + 30 - y;
  useLayoutEffect(() => {
    if (start === undefined || (!dx && !dy) || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return;
    const glide = ref.current!.animate(
      [{ transform: 'translate(0, 0)' }, { transform: 'translate(' + dx + 'px,' + dy + 'px)' }],
      { duration: stepMs, fill: 'both', easing: 'linear' },
    );
    glide.startTime = start;
    return () => glide.cancel();
  }, [dx, dy, start]);
  return (
    <g transform={'translate(' + (x + (halfway ? dx / 2 : 0)) + ' ' + (y + (halfway ? dy / 2 : 0)) + ')'}>
      <g ref={ref} className="court-slide">
        {children}
      </g>
    </g>
  );
}

export function Jester(props: GameProps) {
  const { s, run, send, clockStart } = usePlay(props, rules, {
    ...compass,
    ' ': 'wait',
    backspace: 'undo',
    escape: 'clear',
  });
  const strip = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (strip.current) strip.current.scrollLeft = s.phase === 'plan' ? strip.current.scrollWidth : 0;
  }, [s.route.length, s.phase]);
  const planning = s.phase === 'plan';
  const tip = s.route.at(-1) ?? s.pos;
  const arrows = ['↑', '→', '↓', '←', '◷'];
  const moves = s.route.map((to, i) => arrows[[-s.n, 1, s.n, -1, 0].indexOf(to - (s.route[i - 1] ?? s.pos))]);
  const start = s.phase === 'run' ? clockStart + s.stepAt : undefined;
  const halfway = s.capture?.kind === 'swap';
  const reason =
    s.capture &&
    (halfway
      ? 'Head-on swap with the ' + guards[s.capture.guard].toLowerCase()
      : 'You and the ' + guards[s.capture.guard].toLowerCase() + ' landed together');
  const canAdd = planning && tip !== s.exit;
  const { n, pos, turn } = s,
    x = (v: number) => (v % n) * 60 + 30,
    y = (v: number) => Math.floor(v / n) * 60 + 30;
  return (
    <Arena
      run={run}
      theme="gambit"
      status={<>Court {run.round + 1}/4 · Chance <b>{s.chance}/2</b> · Moves {turn}</>}
      prompt={
        <>
          {planning
            ? 'Plan your route'
            : s.phase === 'run'
              ? 'Following your route'
              : run.good
                ? 'Escaped'
                : s.chance === 1 ? 'Captured · One chance left' : 'Captured · Court over'}
          <small>
            {planning
              ? tip === s.exit
                ? 'Route to the arch ready'
                : s.key >= 0 && !s.route.includes(s.key)
                  ? 'Pick up the key, then reach the arch'
                  : 'Reach the golden arch'
              : (reason ?? (s.phase === 'run' ? 'One step per turn' : 'Through the golden arch'))}
          </small>
        </>
      }
    >
      <svg className="court" key={run.round} data-phase={s.phase} viewBox={'0 0 ' + n * 60 + ' ' + n * 60}>
        <defs>
          <linearGradient id="court-dusk" x2="0.55" y2="1">
            <stop stopColor="#646094" />
            <stop offset=".56" stopColor="#4d477a" />
            <stop offset="1" stopColor="#32335a" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#court-dusk)" />
        {range(n * n).map((i) => (
          <g key={i} transform={'translate(' + x(i) + ' ' + y(i) + ')'}>
            <rect
              x="-30"
              y="-30"
              width="60"
              height="60"
              fill={((i % n) + Math.floor(i / n)) % 2 ? '#ffb9d428' : '#15184944'}
            />
            <path d="M-30 30V-30H30L26 -27H-27V27Z" fill="#fff" opacity=".06" />
            {s.walls.includes(i) && <Pillar />}
            {s.exit === i && <Arch locked={s.key >= 0} />}
          </g>
        ))}
        {s.loops.map((loop, k) => (
          <g key={k} fill={trail[k]}>
            {loop.map((v, i) => {
              const w = at(loop, i + 1),
                dx = x(w) - x(v),
                dy = y(w) - y(v);
              return (
                <g key={v} transform={'translate(' + x(v) + ' ' + y(v) + ')'}>
                  <path
                    stroke={trail[k]}
                    strokeDasharray="5 3"
                    strokeWidth="2.5"
                    d={'M0 0l' + dx + ' ' + dy}
                  />
                  <path
                    transform={
                      'translate(' +
                      dx / 2 +
                      ' ' +
                      dy / 2 +
                      ') rotate(' +
                      (Math.atan2(dy, dx) * 180) / Math.PI +
                      ')'
                    }
                    d="M-7 -6L8 0 -7 6Z"
                  />
                </g>
              );
            })}
          </g>
        ))}
        {s.route.length > 0 && (
          <g className="draft-path" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polyline
              points={[pos, ...s.route].map((v) => x(v) - 8 + ',' + (y(v) + 9)).join(' ')}
              stroke="#181a36"
              strokeWidth="8"
            />
            <polyline
              points={[pos, ...s.route].map((v) => x(v) - 8 + ',' + (y(v) + 9)).join(' ')}
              stroke="#84ffeb"
              strokeWidth="4"
            />
            {s.route.map((v, i) =>
              v === (s.route[i - 1] ?? pos) ? (
                <circle key={i} cx={x(v) - 8} cy={y(v) + 9} r="9" stroke="#84ffeb" strokeWidth="3" />
              ) : null,
            )}
            <rect
              x={x(tip) - 25}
              y={y(tip) - 25}
              width="50"
              height="50"
              rx="9"
              fill="#86ffe421"
              stroke="#87ffeb"
              strokeWidth="3"
            />
          </g>
        )}
        {s.key >= 0 && (
          <g transform={'translate(' + x(s.key) + ' ' + y(s.key) + ')'} className="court-key">
            <title>Golden key</title>
            <CourtKey />
          </g>
        )}
        {s.loops.map((loop, k) => (
          <Slide
            key={k}
            n={n}
            from={at(loop, halfway ? turn - 1 : turn)}
            to={at(loop, s.phase === 'run' ? turn + 1 : turn)}
            start={start}
            halfway={halfway}
          >
            <g
              className="guard"
              transform={s.capture?.guard === k ? 'translate(13 0) scale(.68)' : undefined}
            >
              <title>{guards[k]}</title>
              <Chessman kind={k} />
            </g>
          </Slide>
        ))}
        <Slide
          n={n}
          from={halfway ? s.capture!.from : pos}
          to={s.route[0] ?? pos}
          start={start}
          halfway={halfway}
        >
          {s.capture && (
            <g className="court-impact">
              <circle r="28" fill="none" stroke="#ff8a78" strokeWidth="3" />
              <path fill="#ffe3a2" d="M0 -18L2 -7 7 -10 3 -2 6 2 2 3 0 15 -2 4 -7 9 -4 -1 -9 -5 -3 -5Z" />
            </g>
          )}
          <g className="court-jester" transform={s.capture ? 'translate(-13 0) scale(.68)' : undefined}>
            <svg x="-24" y="-27" width="48" height="54">
              <Fool />
            </svg>
          </g>
        </Slide>
        {canAdd &&
          range(4).map((d) => {
            const v = destination(s, tip, d);
            if (v < 0) return null;
            return (
              <rect
                key={d}
                x={x(v) - 30}
                y={y(v) - 30}
                width="60"
                height="60"
                fill="transparent"
                onClick={() => send(d)}
                style={{ cursor: 'pointer' }}
              />
            );
          })}
      </svg>
      <div className="gambit-panel">
        <div ref={strip} className="route-strip" aria-label="Planned steps">
          {s.route.length ? (
            <span>{moves.join(' ')}</span>
          ) : reason ? (
            s.chance === 1 ? 'Try this court again' : 'No chances left'
          ) : planning ? (
            'Tap a square or use the arrows'
          ) : (
            'Route complete'
          )}
        </div>
        <div className="tools steps">
          {['Up', 'Right', 'Down', 'Left', 'Wait'].map((label, d) => (
            <button
              key={label}
              aria-label={label}
              disabled={!canAdd}
              onClick={() => send(d === 4 ? 'wait' : d)}
            >
              {d === 4 ? label : arrows[d]}
            </button>
          ))}
        </div>
        <div className="tools edit-route">
          <button disabled={!planning || !s.route.length} onClick={() => send('undo')}>
            Undo
          </button>
          <button disabled={!planning || !s.route.length} onClick={() => send('clear')}>
            Clear
          </button>
          <button disabled={!planning || !s.route.length} className="action" onClick={() => send('execute')}>
            {s.phase === 'run' ? 'Moving…' : 'Execute'}
          </button>
        </div>
      </div>
    </Arena>
  );
}
