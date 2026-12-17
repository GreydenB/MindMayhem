import type { GameProps } from '../types/game';
import { Arena, Choices, usePlay, pair } from './Arena';
import { range } from './engine';
import { rules } from './rules/RaceLine';
import './RaceLine.css';
import { useRef } from 'react';
export function Racer({ left = false }: { left?: boolean }) {
  return (
    <svg viewBox="0 0 140 76" style={{ transform: left ? 'scaleX(-1)' : undefined }} aria-hidden="true">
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
      <path fill="#a92c49" d="M5 10H21V28L55 15H80L90 27 134 38 90 49 80 61H55L21 48V66H5Z" />
      <path fill="#ff684d" d="M5 10H21V28L55 15H80L90 27 134 38H5Z" />
      <path fill="#ffbe6f" d="M21 29L55 15H80L73 22 50 23ZM77 30L134 38 78 43Z" />
      <path fill="#fff4c6" d="M5 10H12V66H5ZM45 23L63 18V58L45 53Z" />
      <path fill="#202340" d="M44 38L58 25 78 28 88 38 78 48 58 51Z" />
      <path fill="#62cddb" d="M69 28L79 30 85 38 79 46 69 48Z" />
      <path fill="#fff" d="M70 30L79 32 82 36H70Z" />
    </svg>
  );
}
export function RaceLine(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, pair),
    swipe = useRef<[number, number, number, number] | null>(null);
  return (
    <Arena run={run} prompt="Which way is the middle car facing?" theme="race-line">
      <div
        className="raceway"
        onPointerDown={(e) => {
          if (!e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          swipe.current = [e.pointerId, e.clientX, e.clientY, run.round];
        }}
        onPointerCancel={() => (swipe.current = null)}
        onPointerUp={(e) => {
          const start = swipe.current;
          if (!start || start[0] !== e.pointerId) return;
          swipe.current = null;
          const dx = e.clientX - start[1];
          if (start[3] === run.round && Math.abs(dx) > Math.max(24, Math.abs(e.clientY - start[2])))
            send(dx > 0 ? 1 : 0);
        }}
      >
        <div key={run.round}>
          {range(5).map((i) => (
            <Racer key={i} left={(i === 2 ? s.center : s.outside) === 0} />
          ))}
        </div>
      </div>
      <Choices labels={['← Left', 'Right →']} send={send} />
    </Arena>
  );
}
