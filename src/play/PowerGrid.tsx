import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { range } from './engine';
import { rules, spare } from './rules/PowerGrid';
import './PowerGrid.css';
const labels = ['Harbor', 'Theater', 'Station', 'Museum', 'Market'];
export function Tower({ i = 0, on = true }: { i?: number; on?: boolean }) {
  return (
    <svg viewBox="0 0 80 90">
      <path d="M3 68L40 50 77 68V74L40 90 3 74Z" fill="#263459" />
      <path
        fill={['#aeabfe', '#f3ab92', '#7acfc8', '#abca89', '#f5b85f'][i]}
        d="M10 23L40 10 70 23V65L40 79 10 65Z"
      />
      <path fill="#2c255965" d="M40 36L70 23V65L40 79Z" />
      <path fill="#fff1cf" d="M10 23L40 10 70 23 40 36Z" />
      <path
        fill="#b35b77"
        d={
          [
            'M18 22L40 1 62 22 40 29Z',
            'M19 21Q36 -16 61 21L40 30Z',
            'M30 22V2H45V23Z',
            'M12 22L42 5 68 22Z',
            'M25 24V8L42 1 57 8V24L42 30Z',
          ][i]
        }
      />
      {range(3).map((k) => (
        <path
          key={k}
          fill={on ? '#fffb98' : '#252444'}
          transform={'translate(0 ' + k * 11 + ')'}
          d="M16 34L32 41V47L16 40ZM47 41L64 34V40L47 47Z"
        />
      ))}
    </svg>
  );
}
export function PowerGrid(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  return (
    <Arena
      theme="power"
      run={run}
      status={'Reserve ' + spare(s) + ' / ' + s.supply}
      prompt={s.short ? 'Shortage · protect low stability' : 'Match supply to need'}
    >
      <div className="districts">
        {s.blocks.map((b, i) => (
          <div
            className="district"
            key={i}
            data-state={b.need === b.power ? 'stable' : b.need > b.power ? 'low' : 'high'}
          >
            <Tower i={i} on={b.life > 0 && b.power > 0} />
            <div>
              <strong>{labels[i]}</strong>
              <span>{Math.round(b.life)}%</span>
              <meter min="0" max="100" value={b.life} aria-label="Stability" />
            </div>
            <div>
              <small>{b.need === b.power ? 'Stable' : b.need > b.power ? 'Short' : 'Excess'}</small>
              {b.power} / {b.need}
            </div>
            {['−', '+'].map((v, j) => (
              <button
                aria-label={labels[i] + (j ? ' increase' : ' decrease')}
                key={j}
                onClick={() => send(i * 2 + j)}
                disabled={j ? spare(s) === 0 || b.power === 7 : !b.power}
              >
                {v}
              </button>
            ))}
          </div>
        ))}
      </div>
      <span className="hint">Stability %　 ·　 Supply / Need</span>
    </Arena>
  );
}
