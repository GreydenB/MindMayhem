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
      <path fill="#659ba9" d="M24 -15V12L13 18 16 -14Z" />
      <path fill="#e2fff0" d="M-24 -15H16L8 10H-24Z" />
      <path fill="#202e49" d="M-20 -6L-16 -11H13L18 -6V2L13 6H-16L-20 2Z" />
      <path fill="#446085" d="M-20 -6L-16 -11H6L-16 1Z" />
      <path fill="#91506c" d="M-14 -18L-11 -26H12L15 -18Z" />
      <path fill="#ff8462" d="M-11 -26L-7 -31H7L12 -26Z" />
      <path fill="#ffec9b" d="M-9 -27L-6 -30H5L0 -27ZM-14 16H14V20H-14Z" />
      {[-9, 9].map((x) => (
        <path key={x} transform={'translate(' + x + ' -3)'} d="M0 -5L4 0 0 5 -4 0Z" fill="#92fff5" />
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
      <path fill="#fff6b2" d="M-12 -12L-7 -15 11 -6V11L6 14V-3Z" />
      <path fill="#ffe28d" d="M-14 -5L-4 0V11L-14 6Z" />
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
      status={'Check ' + Math.min(4, run.round + (!run.progressive && s.phase === 'reveal' ? 0 : 1)) + '/4'}
      prompt={
        {
          show: 'Remember the carriers',
          move: 'Follow the cargo',
          check: s.carry.length === 1 ? 'Select the carrier' : 'Select ' + s.carry.length + ' carriers',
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
