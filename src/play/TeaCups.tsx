import type { GameProps } from '../types/game';
import { Arena, usePlay, compass } from './Arena';
import { range } from './engine';
import { rules } from './rules/TeaCups';
import './TeaCups.css';
export function Cup() {
  return (
    <svg viewBox="0 0 100 100">
      <ellipse cx="45" cy="82" rx="41" ry="11" fill="#b05a46" />
      <circle cx="78" cy="45" r="15" stroke="#fff6dd" strokeWidth="10" fill="none" />
      <path fill="#ee7969" d="M7 26H81Q81 84 45 84T7 26" />
      <path fill="#b54e62" d="M81 26Q81 84 45 84L61 40Z" />
      <ellipse cx="44" cy="26" rx="37" ry="16" fill="#fff1ce" />
      <ellipse cx="44" cy="28" rx="28" ry="10" fill="#934431" />
      <path fill="#ffe694" d="M15 50Q44 65 74 50L69 60Q44 75 19 60Z" />
    </svg>
  );
}
function Stack({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 100 100">
      {range(n).map((i) => (
        <g key={i} transform={'translate(0 ' + -i * 14 + ')'} stroke="#58868a" strokeWidth="2">
          <path fill="white" d="M14 52L48 37 86 52 50 70Z" />
          <path fill="#b3e6f4" d="M14 52L50 70 86 52V78L50 96 14 78Z" />
          <path fill="#fff" d="M14 52L50 70V96L14 78Z" />
        </g>
      ))}
    </svg>
  );
}
export function TeaCups(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, compass);
  return (
    <Arena
      run={run}
      theme="tea"
      status={'Garden ' + (run.round + 1) + '/3 · ' + s.cups.length + ' left'}
      prompt={
        <span>
          Up moves{' '}
          <b style={{ display: 'inline-block', color: '#ffdc82', rotate: (s.board + s.pad) * 90 + 'deg' }}>
            ↑
          </b>
        </span>
      }
    >
      <div
        className="tea-maze"
        style={{ rotate: s.board * 90 + 'deg', gridTemplateColumns: 'repeat(' + s.n + ',1fr)' }}
      >
        {s.open.map((open, i) => (
          <div key={i} data-hedge={!open}>
            {s.cups.includes(i) && (
              <div className="porcelain" style={{ rotate: -s.board * 90 + 'deg' }}>
                <Cup />
              </div>
            )}
          </div>
        ))}
        <div
          key={run.round}
          className="sugar-stack"
          style={{
            width: 100 / s.n + '%',
            top: (100 * Math.floor(s.at / s.n)) / s.n + '%',
            left: (100 * (s.at % s.n)) / s.n + '%',
            rotate: -s.board * 90 + 'deg',
          }}
        >
          {s.cups.length ? <Stack n={s.cups.length} /> : <Cup />}
        </div>
      </div>
      <div className="tea-pad">
        {['↑', '→', '↓', '←'].map((arrow, i) => (
          <button key={i} onClick={() => send(i)}>
            {arrow}
          </button>
        ))}
      </div>
    </Arena>
  );
}
