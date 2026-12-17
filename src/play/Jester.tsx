import type { GameProps } from '../types/game';
import { Arena, usePlay, compass } from './Arena';
import { range } from './engine';
import { rules, guards, at } from './rules/Jester';
import './Jester.css';
export function Fool() {
  return (
    <svg viewBox="0 0 80 90">
      <path fill="#662958" d="M28 48L24 85H35L39 68 50 85H65L48 50Z" />
      <path fill="#f94676" d="M9 54L32 40H51L72 52 54 58 60 73 24 68 27 54Z" />
      <path fill="#70e7ce" d="M40 43V70L58 72 50 44Z" />
      <path fill="#ffdb98" d="M22 24H56V41L39 55 22 41Z" />
      <path fill="#2a2042" d="M21 29L57 27V37L42 43 22 37Z" />
      <path fill="white" d="M29 32H33V37H29ZM45 32H49V37H45Z" />
      <path fill="#ff4269" d="M20 29L5 13 26 15 36 2 48 15 74 9 56 29Z" />
      <path fill="#42cebf" d="M26 15L36 2 42 28Z" />
      {[
        [6, 12],
        [35, 4],
        [73, 10],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="5" fill="#ffe587" />
      ))}
    </svg>
  );
}
const ink = ['#ff9673', '#93e8ff', '#ff92db', '#c9ff66'];
const pieces = [
  'M8 8H22V19H32V8H47V19H57V8H72V35H8Z',
  'M38 2L24 22 40 14 30 32Q60 39 57 21Z',
  'M15 36L7 23 30 5 63 9 68 47 32 46 43 25Z',
  'M8 7L25 21 40 3 54 22 72 7 61 35H18Z',
];
export function Jester(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, { ...compass, ' ': 'wait' });
  const { n, pos, turn } = s,
    x = (v: number) => (v % n) * 60 + 30,
    y = (v: number) => Math.floor(v / n) * 60 + 30;
  return (
    <Arena
      run={run}
      theme="gambit"
      status={'Court ' + (run.round + 1) + '/4 · Turn ' + (turn + 1)}
      prompt={
        <>
          {s.key >= 0 ? 'Find the key' : 'Reach the arch'}
          <small>Outlined squares are next</small>
        </>
      }
    >
      <svg className="court" viewBox={'0 0 ' + n * 60 + ' ' + n * 60}>
        {range(n * n).map((i) => (
          <g key={i} transform={'translate(' + x(i) + ' ' + y(i) + ')'}>
            <rect
              x="-30"
              y="-30"
              width="60"
              height="60"
              fill={((i % n) + Math.floor(i / n)) % 2 ? '#645178' : '#413965'}
            />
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
                  {at(loop, turn + 1) === v && (
                    <rect
                      x="-26"
                      y="-26"
                      width="52"
                      height="52"
                      rx="6"
                      stroke={ink[k]}
                      strokeWidth="5"
                      fill={ink[k]}
                      fillOpacity=".18"
                    />
                  )}
                </g>
              );
            })}
          </g>
        ))}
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
            <path fill="#201a4260" d="M40 36H59L54 55 69 72H40Z" />
          </svg>
        ))}
        <svg x={x(pos) - 23} y={y(pos) - 25} width="46" height="50" className="guard">
          <Fool />
        </svg>
        {s.loops.map((l, k) =>
          l.map((v, i) => (
            <text
              key={k + '-' + i}
              fill={ink[k]}
              stroke="#211b38"
              strokeWidth="4"
              paintOrder="stroke"
              fontWeight="bold"
              fontSize="17"
              x={x(v) - 26 + (k % 2) * 40}
              y={y(v) - 11 + Math.floor(k / 2) * 37}
            >
              {i + 1}
            </text>
          )),
        )}
        {[-n, 1, n, -1].map((delta, i) => {
          const v = pos + delta;
          return (
            v >= 0 &&
            v < n * n &&
            Math.abs((v % n) - (pos % n)) <= 1 && (
              <rect
                key={i}
                x={x(v) - 30}
                y={y(v) - 30}
                width="60"
                height="60"
                fill="transparent"
                onClick={() => send(i)}
                style={{ cursor: 'pointer' }}
              />
            )
          );
        })}
      </svg>
      <div className="tools">
        {['↑', '→', '↓', '←', 'Wait'].map((label, i) => (
          <button
            key={i}
            aria-label={['Up', 'Right', 'Down', 'Left', 'Wait'][i]}
            onClick={() => send(i === 4 ? 'wait' : i)}
          >
            {label}
          </button>
        ))}
      </div>
    </Arena>
  );
}
