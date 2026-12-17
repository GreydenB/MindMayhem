import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { range } from './engine';
import { rules } from './rules/GhostTrail';
import './GhostTrail.css';
export function Ghost() {
  return (
    <svg viewBox="0 0 80 90">
      <path d="M9 79V38C9-4 71-4 71 38V79L56 70 41 84 26 70Z" fill="#f4fff7" />
      <path fill="#98e6ec" d="M52 10Q81 28 39 65L9 56V79L26 70 41 84 56 70 71 79V38Q68 16 52 10" />
      <path fill="#393055" d="M20 29H28V42H20ZM43 29H51V42H43Z" />
      <path fill="none" stroke="#624372" strokeWidth="3" d="M29 45Q35 55 42 45" />
    </svg>
  );
}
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
