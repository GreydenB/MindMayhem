import { ArrowUp } from 'lucide-react';
import type { GameProps } from '../types/game';
import { Arena, usePlay, compass } from './Arena';
import { range } from './engine';
import { rules } from './rules/TeaCups';
import './TeaCups.css';
import { memo } from 'react';
import { brass, carve, porcelain } from './art/carve';

export const Cup = memo(function Cup() {
  const { sweep } = carve(0, 0.35, 50);
  return (
    <svg viewBox="-45 0 104 105">
      {sweep(
        [
          [80, 44, 41],
          [85, 40, 38],
          [91, 22, 23],
        ],
        porcelain,
        12,
      )}
      {sweep(
        [
          [80, 39, 38],
          [82, 35, 35],
        ],
        brass,
        12,
      )}
      <path d="M29 36L44 32 54 40 52 54 29 65Z" strokeWidth="8" fill="none" stroke="#ffcf7d" />
      <path d="M29 36L44 32 54 40" strokeWidth="6" fill="none" stroke="#fff7d5" />
      {sweep(
        [
          [26, 38, 38],
          [52, 34, 34],
          [72, 21, 21],
          [80, 15, 15],
        ],
        ['#ffd1a9', '#ff9062', '#df534f', '#b93e51', '#692547'],
        12,
      )}
      {sweep(
        [
          [49, 36, 36],
          [55, 34, 34],
        ],
        brass,
        12,
      )}
      {sweep(
        [
          [24, 39, 39],
          [28, 39, 39],
          [30, 37, 37],
        ],
        porcelain,
        12,
      )}
      <path d="M-33 26L-25 19 -8 15 8 15 25 19 33 26 25 33 8 36 -8 36 -25 33Z" fill="#8d3c32" />
      <path d="M-33 26L-25 19 -8 15 8 15 18 18 -10 23 -25 32Z" fill="#682a39" />
      <path d="M0 52L9 61 0 71 -9 61Z" fill="#fff6ba" />
      <path d="M0 52L9 61 0 71Z" fill="#e79251" />
    </svg>
  );
});
const directions = ['up', 'right', 'down', 'left'];
const keys = ['W', 'D', 'S', 'A'];

function Heading({ direction }: { direction: number }) {
  return (
    <ArrowUp
      className="tea-arrow"
      aria-hidden="true"
      strokeWidth={3.5}
      size={21}
      style={{ rotate: direction * 90 + 'deg' }}
    />
  );
}

export const SugarCube = memo(function SugarCube() {
  return (
    <svg className="sugar-cube" viewBox="0 0 64 68" aria-hidden="true">
      <path fill="#777ac2" d="M3 19L32 4 61 19V49L32 65 3 49Z" />
      <path fill="#fff6e6" d="M3 17L30 3H34L61 17V46L32 61 3 46Z" />
      <path fill="#c4fff6" d="M3 19L32 34V61L3 46Z" />
      <path fill="#93dbef" d="M3 19L24 30 32 34 32 61 18 53Z" />
      <path fill="#e7fffb" d="M3 19L21 28 16 40 3 46Z" />
      <path fill="#80b9eb" d="M32 34L61 19V46L32 61Z" />
      <path fill="#b3eff3" d="M32 34L61 19 53 37Z" />
      <path fill="#777ed2" d="M53 37L61 46 32 61Z" />
      <path fill="#fffeef" d="M3 17L32 2 61 17 32 32Z" />
      <path fill="#fff0c3" d="M3 17L32 2 51 12 32 8Z" />
      <path fill="#b6dfe8" d="M14 17L32 8 50 17 32 26Z" />
      <path fill="#dcf9f4" d="M14 17L32 8V26Z" />
      <path fill="#fff" d="M21 17L32 12 43 17 32 23Z" />
      <path d="M4 18L32 33 60 18M32 33V60" stroke="#fffcde" strokeWidth="2.5" fill="none" />
      <path fill="#fff" d="M46 33L48 38 53 39 48 42 46 48 44 43 39 42 44 39Z" />
    </svg>
  );
});

function Stack({ count }: { count: number }) {
  return (
    <div
      className="sugar-pack"
      data-wide={count > 4}
      role="img"
      aria-label={count === 1 ? '1 sugar cube' : count + ' sugar cubes'}
    >
      {range(count).map((i) => (
        <SugarCube key={i} />
      ))}
    </div>
  );
}

export function TeaCups(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, compass);
  const delivered = s.delivery && run.now - s.delivery.time < 620 ? s.delivery.tile : undefined;
  return (
    <Arena
      run={run}
      theme="tea"
      status={'Garden ' + (run.round + 1) + '/3 · Bumps ' + s.bumps + '/8'}
      prompt={
        <div className="tea-guide">
          <span
            className="tea-stock"
            role="img"
            aria-label={s.cups.length === 1 ? '1 cube left' : s.cups.length + ' cubes left'}
          >
            {range(s.total).map((i) => (
              <span key={i}>{i < s.cups.length && <SugarCube />}</span>
            ))}
          </span>
        </div>
      }
    >
      <div
        key={run.round}
        className="tea-maze"
        style={{ rotate: s.board * 90 + 'deg', gridTemplateColumns: 'repeat(' + s.n + ',1fr)' }}
      >
        {s.open.map((open, i) => (
          <div key={i} data-hedge={!open}>
            {(s.cups.includes(i) || delivered === i || (!s.cups.length && s.at === i)) && (
              <div
                className="porcelain"
                data-served={delivered === i}
                style={{ rotate: -s.board * 90 + 'deg' }}
              >
                <Cup />
                {delivered === i && <SugarCube />}
              </div>
            )}
          </div>
        ))}
        {s.cups.length > 0 && (
          <div
            className="sugar-stack"
            data-serving={s.at === delivered}
            style={{
              width: 100 / s.n + '%',
              top: (100 * Math.floor(s.at / s.n)) / s.n + '%',
              left: (100 * (s.at % s.n)) / s.n + '%',
              rotate: -s.board * 90 + 'deg',
            }}
          >
            <Stack count={s.cups.length} />
          </div>
        )}
      </div>
      <div className="tea-pad">
        {keys.map((key, i) => (
          <button key={key} onClick={() => send(i)} aria-label={key + ' or arrow ' + directions[i]}>
            <span>{key}</span>
            <Heading direction={i} />
          </button>
        ))}
      </div>
    </Arena>
  );
}
