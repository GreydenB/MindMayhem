import type { GameProps } from '../types/game';
import { Arena, usePlay, compass } from './Arena';
import { range } from './engine';
import { rules } from './rules/RaceLine';
import './RaceLine.css';
import { memo, useRef } from 'react';
export const Racer = memo(function Racer() {
  return (
    <svg viewBox="0 0 140 76" aria-hidden="true">
      <path d="M24 10V66M101 10V66" stroke="#121932" strokeWidth="7" />
      {[20, 100].map((x) => (
        <g key={x}>
          {[5, 54].map((y) => (
            <g key={y}>
              <rect x={x - 10} y={y} width="26" height="17" rx="5" fill="#0d1726" />
              <path d={`M${x - 6} ${y + 4}h17`} stroke="#556079" strokeWidth="3" />
            </g>
          ))}
        </g>
      ))}
      <path fill="#242440" d="M84 21L106 28 87 36ZM84 55L106 48 87 40Z" />
      <path fill="#a92c49" d="M5 10H21V28L55 15H80L90 27 134 38 90 49 80 61H55L21 48V66H5Z" />
      <path fill="#ff684d" d="M5 10H21V28L55 15H80L90 27 134 38H5Z" />
      <path fill="#ffbe6f" d="M21 29L55 15H80L73 22 50 23ZM77 30L134 38 78 43Z" />
      <path fill="#fff4c6" d="M5 10H12V66H5ZM45 23L63 18V58L45 53Z" />
      <path fill="#ecaa73" d="M5 10H12V66L5 60ZM62 39V58L46 53 46 42Z" />
      <path fill="#fc8750" d="M12 10L21 14V62L12 66Z" />
      <path fill="#ffec8d" d="M56 15L79 15 83 20 64 18 21 29Z" />
      <path fill="#f47352" d="M74 45L88 49 80 60 64 58Z" />
      <path fill="#202340" d="M44 38L58 25 78 28 88 38 78 48 58 51Z" />
      <path fill="#62cddb" d="M69 28L79 30 85 38 79 46 69 48Z" />
      <path fill="#ffedd3" d="M80 34L133 38 80 39 91 37Z" />
      <path fill="#fff" d="M70 30L79 32 82 36H70Z" />
    </svg>
  );
});
type Swipe = { pointer: number; x: number; y: number; round: number };
const Stands = memo(function Stands() {
  const shirts = ['#ff9068', '#fbd580', '#64ddb9', '#98a6ff', '#ffefcf', '#b583d8'];
  return (
    <svg className="race-stands" viewBox="0 0 68 620" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#313358" d="M0 0H68V620H0Z" />
      {range(3).map((i) => (
        <g key={i} transform={'translate(' + i * 21 + ' 0)'}>
          <path fill="#616392" d="M0 5H21V615H0Z" />
          <path fill="#333b64" d="M15 5H21V615H15Z" />
          {range(24).map((k) => {
            if ((i * 23 + k * 17) % 11 === 2) return null;
            return (
              <g key={k} transform={`translate(9 ${18 + k * 25 + Math.floor(k / 6) * 4 + (i % 2) * 5})`}>
                <path
                  d="M-7 -7L5 -9 9 -4V5L3 9 -7 7Z"
                  fill={shirts[(k * k + i * 7 + Math.floor(k / 2)) % 6]}
                />
                <path d="M-6 -7L0 -9 1 8 -6 7Z" fill="#25254b38" />
                <path d="M-5 0L-1 -6H5L8 0 5 5H-1Z" fill={k % 3 === 1 ? '#f7b17e' : '#392649'} />
                <path d="M-4 -2L-1 -6H5L3 -3Z" fill="#ffffff57" />
              </g>
            );
          })}
        </g>
      ))}
      {[0, 155, 310, 465, 614].map((y) => (
        <path key={y} transform={'translate(0 ' + y + ')'} fill="#e8b699" d="M0 0H68V6H0Z" />
      ))}
    </svg>
  );
});

export function RaceLine(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, compass);
  const swipe = useRef<Swipe | null>(null);
  function move(e: React.PointerEvent<HTMLDivElement>) {
    const start = swipe.current;
    if (!start || start.pointer !== e.pointerId) return;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    swipe.current = null;
    if (run.round !== start.round) return;
    send(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0);
  }
  return (
    <Arena run={run} prompt="Which way does the center car face?" theme="race-line">
      <div
        className="race-gesture"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0 || e.pointerType === 'mouse') return;
          e.currentTarget.setPointerCapture(e.pointerId);
          swipe.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, round: run.round };
        }}
        onPointerMove={move}
        onLostPointerCapture={(e) => {
          if (e.pointerId === swipe.current?.pointer) swipe.current = null;
        }}
        onPointerUp={move}
      >
        <div className="raceway">
          <Stands />
          <div className="race-field" key={run.round}>
            {s.cars.map(({ x, y, direction }, i) => (
              <div className="grid-car" key={i} style={{ left: x + '%', top: y + '%' }}>
                <div className="lane-car" style={{ rotate: (direction - 1) * 90 + 'deg' }}>
                  <Racer />
                </div>
              </div>
            ))}
          </div>
          <Stands />
        </div>
        {!run.untimed && <progress className="race-timer" max={s.limit} value={Math.max(0, s.limit - run.elapsed)} />}
        <div className="race-instruction">
          <span>Use the arrow keys</span>
          <span>Swipe in the direction of the nose</span>
        </div>
      </div>
    </Arena>
  );
}
