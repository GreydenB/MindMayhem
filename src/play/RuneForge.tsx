import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { range } from './engine';
import { rules, properties, glyphs, type Law } from './rules/RuneForge';
import './RuneForge.css';
const colors = ['#ffd272', '#5fefba', '#ff8495', '#92d9ff'];
const forms = [
  'M0 -43A43 43 0 1 0 0 43A43 43 0 1 0 0 -43',
  'M0 -49L48 0 0 49 -48 0Z',
  'M0 -45L42 -31 36 23 0 48 -36 23 -42 -31Z',
  'M-25 -39H25L46 0 25 39H-25L-46 0Z',
];
export function Rune({ design }: { design: string }) {
  const die = Number(design.slice(4));
  const [i, j, k, n] = design.split('').map(Number),
    d = forms[i];
  return (
    <svg viewBox="-54 -53 108 112">
      <path d={d} transform="translate(0 6)" fill="#76495c" />
      <path d={d} fill={colors[j]} stroke="#fff4c3" strokeWidth="1.6" />
      <path d={d} fill="#38155670" transform="scale(.81)" />
      <path d="M-24 -19L0 -30 20 -15 -15 12Z" fill="#fffdce40" />
      {die > 0 && (
        <text textAnchor="middle" y="36" fontSize="11" fill="#29183d">
          {die + 1}
        </text>
      )}
      {range(n + 1).map((i) => (
        <path
          fill="#29183d"
          key={i}
          fillRule="evenodd"
          transform={
            'translate(' +
            (n === 0 ? 0 : n === 2 && i === 2 ? 0 : i % 2 ? 10 : -10) +
            ' ' +
            (n < 2 ? 0 : i < 2 ? -10 : 10) +
            ')'
          }
          d={glyphs[k]}
        />
      ))}
    </svg>
  );
}
function law({ a, b, x, y, op }: Law) {
  return (
    properties[a][x] +
    (op === 0
      ? ''
      : ['', ' or ', ' without ', ' or '][op] + properties[b][y] + (op === 3 ? ' (only one)' : ''))
  );
}
export function RuneForge(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  return (
    <Arena
      run={run}
      theme="forge"
      status={'Law ' + (run.round + 1) + '/3'}
      prompt={s.solved ? law(s.rule) : 'Discover the law · ' + run.streak + '/3 accepted'}
    >
      <div className="anvil">
        <div className="gemstone" key={s.history.length}>
          <Rune design={s.design + s.stamp} />
        </div>
        <div className="forge-options">
          {properties.map((row, k) => (
            <div key={k}>
              {row.map((v, i) => (
                <button key={i} aria-pressed={Number(s.design[k]) === i} onClick={() => send(4 * k + i)}>
                  {v}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      <button className="action" disabled={s.solved} onClick={() => send('forge')}>
        Forge{s.stamp ? ' · die ' + (s.stamp + 1) : ''}
      </button>
      <div className="experiments plinth">
        <strong>Experiments · {s.history.length}</strong>
        <div key={s.history.length}>
          {!s.history.length && <small>Test a design to begin</small>}
          {s.history.map(({ design, ok }, i) => (
            <div key={i} data-ok={ok}>
              <Rune design={design} />
              {properties.map((row, k) => row[+design[k]]).join(' · ')}{' '}
              {s.stamp ? '№' + (+design.slice(4) + 1) : ''}
              <b>{ok ? '✓' : '×'}</b>
            </div>
          ))}
        </div>
      </div>
    </Arena>
  );
}
