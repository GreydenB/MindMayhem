import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { range } from './engine';
import { rules } from './rules/Summit';
import './Summit.css';
export function Alpine({ alt = 300 }: { alt?: number }) {
  return (
    <svg viewBox="0 0 86 330">
      <path fill="#686395" d="M3 318L31 66 57 25 85 321Z" />
      <path fill="#aea3cf" d="M57 25L45 194 5 318 31 66Z" />
      <path fill="#e2fffb" d="M24 125L31 66 57 25 70 113 54 86 41 111 36 96Z" />
      <path stroke="#fff" d="M57 26V2" />
      <path fill="#ff7058" d="M57 2L85 9 57 16Z" />
      {range(8).map((i) => (
        <path key={i} fill="#f8ede5" d={`M${6 + i * 5} ${309 - i * 40}l28 -4 -2 6 -26 4Z`} />
      ))}
      <g style={{ translate: alt / 20 + 'px ' + -alt * 0.4 + 'px', transition: 'translate .42s ease-out' }}>
        <path stroke="#241f47" strokeWidth="5" d="M18 289L13 307M18 289L27 303M18 286L31 276" />
        <path fill="#fd6553" d="M12 280H25L26 295H9Z" />
        <path fill="#ffce71" d="M9 274L11 267 19 263 27 268 30 275 23 282 12 281Z" />
        <path fill="#fff8d8" d="M9 274L11 267 19 263 22 269Z" />
        <path fill="#b63a55" d="M18 283L26 294H14ZM10 283L2 286V294L9 296Z" />
        <path fill="#302351" d="M16 274H29L25 281H18Z" />
      </g>
    </svg>
  );
}
export function Summit(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  return (
    <Arena
      run={run}
      theme="summit"
      status={'Pitch ' + (run.round + 1) + '/7 · ' + s.alt + ' m'}
      prompt={
        {
          focus: 'Get ready',
          show: 'Remember the holds',
          recall: 'Lowest to highest',
          rest: 'Check your route',
        }[s.phase]
      }
    >
      <div className="ascent">
        <Alpine alt={s.alt} />
        <div className="crag">
          {range(16).map((i) => {
            const j = s.cells.indexOf(i),
              used = j >= 0 && j < s.step;
            return j < 0 || s.phase === 'focus' ? (
              <i key={i} />
            ) : (
              <button
                key={i}
                data-used={used}
                disabled={used || s.phase !== 'recall'}
                aria-label={'Hold ' + (i + 1)}
                onClick={() => send(i)}
              >
                {used || s.phase !== 'recall' ? s.values[j] : '◆'}
              </button>
            );
          })}
        </div>
      </div>
    </Arena>
  );
}
