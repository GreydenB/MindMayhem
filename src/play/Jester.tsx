import type { GameProps } from '../types/game';
import { Arena, usePlay, compass } from './Arena';
import { range } from './engine';
import { rules, guards, at, destination } from './rules/Jester';
import './Jester.css';
import { memo, useRef, useLayoutEffect } from 'react';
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
const ink = ['#ff9673', '#93e8ff', '#ff92db', '#c9ff66'];
const pieces = [
  'M8 8H22V19H32V8H47V19H57V8H72V35H8Z',
  'M38 2L24 22 40 14 30 32Q60 39 57 21Z',
  'M15 36L7 23 30 5 63 9 68 47 32 46 43 25Z',
  'M8 7L25 21 40 3 54 22 72 7 61 35H18Z',
];
export function Jester(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, {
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
  const canAdd = planning && tip !== s.exit;
  const { n, pos, turn } = s,
    x = (v: number) => (v % n) * 60 + 30,
    y = (v: number) => Math.floor(v / n) * 60 + 30;
  return (
    <Arena
      run={run}
      theme="gambit"
      status={'Court ' + (run.round + 1) + '/4 · Moves ' + turn}
      prompt={
        <>
          {planning
            ? 'Plan your route'
            : s.phase === 'run'
              ? 'Following your route'
              : run.good
                ? 'Escaped'
                : 'Captured'}
          <small>
            {planning
              ? tip === s.exit
                ? 'Route to the arch ready'
                : s.key >= 0 && !s.route.includes(s.key)
                  ? 'Pick up the key, then reach the arch'
                  : 'Reach the golden arch'
              : 'One step per turn'}
          </small>
        </>
      }
    >
      <svg className="court" key={run.round} data-phase={s.phase} viewBox={'0 0 ' + n * 60 + ' ' + n * 60}>
        {range(n * n).map((i) => (
          <g key={i} transform={'translate(' + x(i) + ' ' + y(i) + ')'}>
            <rect
              x="-30"
              y="-30"
              width="60"
              height="60"
              fill={((i % n) + Math.floor(i / n)) % 2 ? '#645178' : '#413965'}
            />
            <path d="M-30 30V-30H30L26 -27H-27V27Z" fill="#fff" opacity=".06" />
            {s.walls.includes(i) && (
              <path
                fill="#191831"
                stroke="#aea1ca"
                d="M-23 17V-14L-12 -24H12L23 -14V17L0 25ZM-23 -14L0 -6 23 -14M0 -6V25"
              />
            )}
            {s.exit === i && (
              <path fill="#392749" stroke="#ffe891" strokeWidth="6" d="M-18 25V-5A18 18 0 0 1 18 -5V25" />
            )}
            {s.key === i && (
              <path
                fill="none"
                stroke="#ffe77d"
                strokeWidth="6"
                d="M-7 6a10 10 0 1 1 -1 -1L17 -20M6 -9l8 8M14 -17l7 7"
              />
            )}
          </g>
        ))}
        {s.loops.map((loop, k) => (
          <g key={k} fill={ink[k]}>
            {loop.map((v, i) => {
              const w = at(loop, i + 1),
                dx = x(w) - x(v),
                dy = y(w) - y(v);
              return (
                <g key={v} transform={'translate(' + x(v) + ' ' + y(v) + ')'}>
                  <path stroke={ink[k]} strokeDasharray="5 3" strokeWidth="2.5" d={'M0 0l' + dx + ' ' + dy} />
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
        {s.loops.map((l, k) => (
          <svg
            key={k}
            className="guard"
            x={x(at(l, turn)) - 19}
            y={y(at(l, turn)) - 21}
            width="38"
            height="46"
            viewBox="0 0 80 90"
          >
            <title>{guards[k]}</title>
            <path
              fill={ink[k]}
              stroke="#291d45"
              strokeWidth="3"
              d={pieces[k] + 'M21 35H59L54 55 69 72H11L26 55ZM6 74H74V86H6Z'}
            />
            <path fill="#26174459" d="M40 36H59L54 55 69 72H40ZM40 75H74V85H40Z" />
            <path fill="#fff8" d="M22 36H37L29 55 13 70ZM8 74H72V78H8Z" />
            <path stroke="#322143" strokeWidth="4" d="M17 39H63M23 55H57" />
          </svg>
        ))}
        <svg x={x(pos) - 23} y={y(pos) - 25} width="46" height="50" className="guard">
          <Fool />
        </svg>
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
