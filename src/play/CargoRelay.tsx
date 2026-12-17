import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { range } from './engine';
import { rules } from './rules/CargoRelay';
import './CargoRelay.css';
export function Bot() {
  return (
    <svg viewBox="-32 -32 64 64">
      <ellipse cy="22" rx="28" ry="8" fill="#13283888" />
      <path d="M-24 4H24V23H-24Z" fill="#1e2443" />
      <path d="M-17 16H17V25H-17Z" fill="#ff8554" />
      <path fill="#788eb5" d="M-24 -15L-13 -26H14L24 -15V12L14 18H-15L-24 12Z" />
      <path fill="#ffedbc" d="M-24 -15L-13 -26H14L24 -15Z" />
      <path fill="#96dad6" d="M-24 -15H24V10H-24Z" />
      <rect x="-19" y="-11" width="38" height="16" rx="7" fill="#202e49" />
      {[-9, 9].map((x) => (
        <circle key={x} cx={x} cy="-4" r="4" fill="#92fff5" />
      ))}
    </svg>
  );
}
function Crate({ x, y }: { x: number; y: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <path fill="#ec8224" stroke="#fff59c" strokeWidth="3" d="M-17 -9L0 -18 17 -9V9L0 18 -17 9Z" />
      <path fill="#ffdf57" d="M-17 -9L0 -18 17 -9 0 0Z" />
      <path fill="#ae5527" d="M0 0L17 -9V9L0 18Z" />
    </g>
  );
}
export function CargoRelay(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, { enter: 'ok' });
  const check = s.phase === 'check',
    p = (run.now - s.transfer) / 660;
  return (
    <Arena
      theme="depot"
      run={run}
      status={'Check ' + Math.min(4, run.round + (s.phase === 'reveal' ? 0 : 1)) + '/4'}
      prompt={
        {
          show: 'Remember the carriers',
          move: 'Follow the cargo',
          check: 'Select ' + s.carry.length + ' carriers',
          reveal: 'Current carriers',
        }[s.phase]
      }
    >
      <svg viewBox="0 0 400 400" className="plinth floor">
        {range(5).map((i) => (
          <path
            key={i}
            fill="none"
            stroke="#ffffff18"
            strokeWidth="2"
            d={'M' + 80 * i + ' 0v400M0 ' + 80 * i + 'h400'}
          />
        ))}
        <rect
          x="12"
          y="12"
          width="376"
          height="376"
          rx="12"
          fill="none"
          stroke="#ffbe684a"
          strokeWidth="8"
          strokeDasharray="19 8"
        />
        {s.bots.map(({ x, y }, i) => (
          <g
            key={i}
            transform={'translate(' + x + ' ' + y + ')'}
            role="button"
            aria-label={'Robot ' + (i + 1)}
            tabIndex={check ? 0 : -1}
            aria-pressed={s.pick.includes(i)}
            onKeyDown={(e) => {
              if (e.key === ' ') send(i);
            }}
            onClick={() => send(i)}
            style={{ cursor: check ? 'pointer' : 'default' }}
          >
            <circle
              r="31"
              strokeWidth="4"
              fill="transparent"
              stroke={s.pick.includes(i) ? '#66ffd8' : 'none'}
            />
            <svg x="-31" y="-31" width="62" height="62">
              <Bot />
            </svg>
            {(s.phase === 'show' || s.phase === 'reveal') && s.carry.includes(i) && <Crate x={0} y={-19} />}
          </g>
        ))}
        {s.pairs.map(([i, j]) => {
          const a = s.bots[i],
            b = s.bots[j];
          return (
            <g key={i}>
              <path
                stroke="#ffe787"
                strokeDasharray="7 4"
                strokeWidth="4"
                d={'M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y}
              />
              <Crate x={a.x + (b.x - a.x) * p} y={a.y + (b.y - a.y) * p - 17 * Math.sin(p * Math.PI)} />
            </g>
          );
        })}
      </svg>
      <button
        className="action"
        disabled={!check || s.pick.length !== s.carry.length}
        onClick={() => send('ok')}
      >
        Confirm · {s.pick.length}/{s.carry.length}
      </button>
    </Arena>
  );
}
