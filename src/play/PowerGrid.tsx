import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { City, Tower, labels, type DistrictState } from './art/City';
export { Tower };
import { rules, spare } from './rules/PowerGrid';
import './PowerGrid.css';
export function PowerGrid(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  const signals: DistrictState[] = s.blocks.map((b) =>
    !b.life || !b.power ? 'off' : b.need === b.power ? 'stable' : b.need > b.power ? 'low' : 'high',
  );
  return (
    <Arena
      theme="power"
      run={run}
      status={'Reserve ' + spare(s) + ' / ' + s.supply}
      prompt={s.short ? 'Shortage · protect low stability' : 'Match supply to need'}
    >
      <City signals={signals} />
      <div className="power-controls">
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
      </div>
    </Arena>
  );
}
