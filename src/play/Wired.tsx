import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { range } from './engine';
import { rules } from './rules/Wired';
import './Wired.css';
import { useState, type PointerEvent } from 'react';
const inks = ['#ffc659', '#49ffd2', '#ff749b', '#99aeff'];
export function Wired(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, { z: 'undo', r: 'reset', enter: 'submit' });
  const [held, hold] = useState(-1),
    [tip, move] = useState<number[]>([]);
  const connect = (v: number) => {
    if (held >= 0 && held !== v) {
      send('' + held + v);
      hold(-1);
    } else hold(held === v ? -1 : v);
  };
  const locate = (e: PointerEvent<SVGSVGElement>) => {
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      e.currentTarget.getScreenCTM()!.inverse(),
    );
    return { x, y, id: s.posts.findIndex(([a, b]) => Math.hypot(x - a, y - b) < 36) };
  };
  return (
    <Arena
      run={run}
      theme="wired"
      accent="#79f8e4"
      status={s.known.length + '/3 circuits'}
      prompt={
        <>
          Amber to teal
          <small>
            {
              ['Use any route', 'Include the purple relay', 'Avoid the red post', 'Use at least five posts',
              `One path through all purple relays · ${s.wireLimit} wires max`][
                s.mode
              ]
            }
          </small>
        </>
      }
    >
      <svg
        className="switchboard plinth"
        viewBox="0 0 370 360"
        onPointerDown={(e) => {
          const { id } = locate(e);
          if (id >= 0 && !s.pulse) {
            e.currentTarget.setPointerCapture(e.pointerId);
            if (held < 0) hold(id);
          }
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            const { id, x, y } = locate(e);
            move(s.posts[id] ?? [x, y]);
          }
        }}
        onPointerCancel={() => {
          move([]);
          hold(-1);
        }}
        onPointerUp={(e) => {
          const { id } = locate(e);
          if (id !== held && id >= 0 && held >= 0) connect(id);
          if (id < 0) hold(-1);
          move([]);
        }}
      >
        {range(9).map((i) => (
          <path
            key={i}
            d={'M0 ' + i * 43 + 'h85l31 31H246l31 -31H370'}
            fill="none"
            stroke="#80fff626"
            strokeWidth="2"
          />
        ))}
        {s.links.map((edge, i) => {
          const [[x, y], [a, b]] = edge.split('').map((j) => s.posts[+j]);
          const d =
            'M' + x + ' ' + y + 'Q' + ((x + a) / 2 + 20) + ' ' + ((y + b) / 2 + 30) + ' ' + a + ' ' + b;
          return (
            <g key={edge} fill="none">
              <path d={d} stroke="#13283e" strokeWidth="13" />
              <path d={d} stroke={inks[i % 4]} strokeWidth="8" />
              <path
                d={d}
                className={s.pulse ? 'electric' : ''}
                stroke="white"
                opacity={s.pulse ? 1 : 0.45}
                strokeWidth={s.pulse ? 6 : 2}
              />
            </g>
          );
        })}
        {held >= 0 && s.posts[held] && tip.length > 0 && (
          <path stroke="white" strokeWidth="5" strokeDasharray="8 4" d={'M' + s.posts[held] + 'L' + tip} />
        )}
        {s.posts.map(([x, y], i) => {
          const c =
            i < 2
              ? inks[i]
              : (i === 2 && s.mode === 1) || (s.mode === 4 && i < 2 + s.relays)
                ? '#d498ff'
                : i === 2 && s.mode === 2
                  ? '#ff5469'
                  : '#efffef';
          const label =
            i === 0
              ? 'Source'
              : i === 1
                ? 'Receiver'
                : (i === 2 && s.mode === 1) || (s.mode === 4 && i < 2 + s.relays)
                  ? 'Relay'
                  : i === 2 && s.mode === 2
                    ? 'Blocked'
                    : 'Post ' + (i + 1);
          return (
            <g
              key={i}
              transform={'translate(' + x + ' ' + y + ')'}
              role="button"
              tabIndex={0}
              aria-pressed={held === i}
              aria-label={label}
              onKeyDown={(e) => {
                if (e.key === ' ') {
                  e.preventDefault();
                  connect(i);
                }
              }}
              style={{ cursor: 'pointer' }}
            >
              <circle r="34" fill="transparent" stroke={held === i ? '#fff' : 'none'} strokeWidth="3" />
              <path fill="#aa673b" d="M-27 3L-15 -18H15L27 3V13L15 29H-15L-27 13Z" />
              <path fill="#bbabaf" d="M-24 2L-13 -14H13L24 2V10L13 23H-13L-24 10Z" />
              <path fill="#fff6da" d="M-24 -3L-13 -20H13L24 -3 13 15H-13Z" />
              <path fill="#ac6538" stroke="#ffca82" strokeWidth="3" d="M-20 -5L-10 -22H10L20 -5 10 12H-10Z" />
              <path
                fill={c}
                d="M-16 -7L-9 -21H9L16 -7 9 8H-9Z"
                style={{ filter: i < 2 ? 'drop-shadow(0 0 8px ' + c + ')' : '' }}
              />
              <path d="M-16 -7L-9 -21H9L-9 -10 -9 8Z" fill="#fff5" />
              <path d="M9 -21L16 -7 9 8H-9L9 1Z" fill="#49286125" />
              <text textAnchor="middle" fontWeight="900" fontSize="23" fill="#29334a">
                {i === 0 ? '+' : i === 1 ? '−' : label === 'Blocked' ? '×' : label === 'Relay' ? '◆' : '·'}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="tools">
        {['Undo', 'Reset', 'Submit'].map((label) => (
          <button
            key={label}
            disabled={s.pulse}
            className={label === 'Submit' ? 'action' : ''}
            onClick={() => {
              hold(-1);
              send(label.toLowerCase());
            }}
          >
            {label}
          </button>
        ))}
      </div>
    </Arena>
  );
}
