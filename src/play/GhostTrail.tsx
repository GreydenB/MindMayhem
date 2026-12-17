import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { range } from './engine';
import { rules } from './rules/GhostTrail';
import './GhostTrail.css';
import { memo } from 'react';
import { carve, midnight, brass } from './art/carve';

export const Ghost = memo(function Ghost() {
  const { gem, sweep, line } = carve(-0.15, 0.1, 43);
  const ice = ['#ffffff', '#d9ffff', '#a1fbf8', '#60c6d9', '#5471bc'] as const;
  return (
    <svg viewBox="-42 0 84 98">
      <path d="M-26 42L-32 68 -39 77 -19 74 -13 87 3 78 29 87 23 63 21 41Z" fill="#dffffa" />
      <path d="M-26 42L-19 74 -13 87 -8 53 3 78 29 87 21 41Z" fill="#8cdef2" />
      <path d="M-7 45L3 78 15 70 29 87 16 42Z" fill="#66b7d9" />
      {sweep(
        [
          [4, 5, 5],
          [13, 20, 21],
          [29, 29, 30],
          [47, 26, 26],
          [56, 13, 15],
        ],
        ice,
      )}
      {sweep(
        [
          [21, 9, 10, 0, 18],
          [30, 21, 17, 0, 15],
          [44, 18, 17, 0, 16],
          [50, 8, 7, 0, 18],
        ],
        midnight,
      )}
      {[-1, 1].map((k) => (
        <g key={k}>{line('#c9fffd', 4, [k * 9, 31, 32], [k * 9, 36, 32])}</g>
      ))}
      {gem([0, 56, 19], 5, 6, brass, 6)}
      <path d="M-26 50L-41 63 -30 65 -18 58M22 50L39 60 29 65 18 58" fill="#faffff" />
      <path d="M-9 87L-5 92 -9 97 -13 92ZM18 89L20 92 18 95 16 92Z" fill="#9dfff4" />
    </svg>
  );
});
export function GhostTrail(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  return (
    <Arena
      theme="courtyard"
      run={run}
      status={'Trail ' + (run.round + 1) + '/6'}
      prompt={
        s.phase === 'watch'
          ? 'Watch the ghost'
          : s.phase === 'review'
            ? 'The trail'
            : 'Find door ' + (s.step + 1) + ' of ' + s.path.length
      }
    >
      <div className="doorway" style={{ gridTemplateColumns: 'repeat(' + s.n + ',1fr)' }}>
        {range(s.n * s.n).map((i) => {
          const open = s.phase === 'watch' && s.path[s.step] === i,
            index = s.path.indexOf(i);
          return (
            <button
              key={i}
              disabled={s.phase !== 'recall'}
              data-open={open}
              aria-label={'Door ' + (i + 1)}
              onClick={() => send(i)}
            >
              {open ? (
                <Ghost />
              ) : s.phase !== 'watch' && index >= 0 && (index < s.step || s.phase === 'review') ? (
                <b>{index + 1}</b>
              ) : (
                <i />
              )}
            </button>
          );
        })}
      </div>
    </Arena>
  );
}
