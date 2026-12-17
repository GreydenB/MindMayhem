import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { rules } from './rules/Equilibrium';
import './Equilibrium.css';
const seals = [
  'M0 -35L31 18H-31Z',
  'M0 -31A31 31 0 1 0 0 31A31 31 0 1 0 0 -31',
  'M0 -35L35 0 0 35 -35 0Z',
  'M-12 -32H12V-12H32V12H12V32H-12V12H-32V-12H-12Z',
];
function Seal({ id }: { id: number }) {
  return (
    <svg viewBox="-46 -46 92 92">
      <path fill="#d9845c" transform="translate(0 5)" d={seals[id % 4]} />
      <path fill="#ffc36e" d={seals[id % 4]} />
      <path fill="#ffe5af" transform="scale(.83)" d={seals[id % 4]} />
      {id >= 4 && <circle r="9" fill="#322b54" />}
    </svg>
  );
}
export function Equilibrium(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, { a: 'left', d: 'right', ' ': 'match' });
  return (
    <Arena
      run={run}
      theme="beam"
      status={s.falls + ' falls'}
      prompt={
        <span className="seal-goal">
          Target <Seal id={s.target} />
        </span>
      }
    >
      <div className="beam-controls">
        <div className="seal" key={s.trial} data-hit={s.hit}>
          <Seal id={s.symbol} />
        </div>
        <svg viewBox="-180 -92 360 140">
          <path fill="#bd728c" d="M0 0L-49 41H49Z" />
          <path fill="#ffc684" d="M0 0V41H49Z" />
          <path fill="#ffebbe" d="M-50 41H50L42 47H-42Z" />
          <path fill="#874778" d="M-14 41V32A14 14 0 0 1 14 32V41Z" />
          <path fill="#332453" d="M-8 41V31Q-7 19 1 19Q14 19 14 32V41Z" />
          <g transform={'rotate(' + s.tilt * 0.15 + ')'}>
            <rect x="-157" width="314" height="12" rx="6" fill="#996b92" />
            <rect x="-157" width="314" height="6" rx="3" fill="#ffedba" />
            <path d="M-156 3L-145 -1 -137 3 -145 7ZM156 3L145 -1 137 3 145 7Z" fill="#f89563" />
            <g
              transform={
                'translate(' +
                s.x * 151 +
                ' ' +
                (-17 +
                  Math.min(100, Math.max(0, (s.respawn > run.now ? run.now - s.respawn + 1000 : 0) * 0.3))) +
                ') rotate(' +
                s.x * 500 +
                ')'
              }
              opacity={run.now < s.respawn ? Math.max(0, (s.respawn - run.now - 680) / 320) : 1}
            >
              <circle r="17" fill="#49c1d4" />
              <path d="M-13 -11L2 -17 14 -9 6 6 -8 11Z" fill="#84faff" />
              <path fill="#fff" d="M-10 -9L-2 -13 2 -6 -6 -3Z" />
            </g>
          </g>
          <circle r="6" cy="7" fill="#602e57" />
        </svg>
        <input
          aria-label="Tilt"
          type="range"
          min="0"
          max="200"
          value={s.tilt + 100}
          onChange={(e) => send(+e.currentTarget.value)}
          onKeyDown={(e) => {
            if ([' ', 'a', 'd'].includes(e.key)) {
              e.preventDefault();
              if (!e.repeat) send(e.key === ' ' ? 'match' : e.key === 'a' ? 'left' : 'right');
            }
          }}
        />
        <button
          className="action"
          disabled={s.hit}
          onPointerDown={(e) => {
            if (e.pointerType === 'touch') send('match');
          }}
          onClick={(e) => {
            if ((e.nativeEvent as PointerEvent).pointerType !== 'touch') send('match');
          }}
        >
          Match
        </button>
      </div>
    </Arena>
  );
}
