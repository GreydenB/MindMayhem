import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { range } from './engine';
import { rules } from './rules/MessageMatch';
import './MessageMatch.css';
export function Courier() {
  return (
    <svg viewBox="0 0 110 100">
      <path
        fill="#68394a"
        d="M27 48L6 51 2 79 18 61 21 94H30L35 71H61L69 96H78L74 60 85 39 100 45 107 35 89 19 80 9 77 23 61 45Z"
      />
      <path fill="#bf6a42" d="M22 50L65 44 84 20 106 36 87 33 69 66 22 60Z" />
      <path d="M27 48L64 44 55 63 27 60 23 74 18 61Z" fill="#ed9151" />
      <path d="M20 50L6 51 2 79 13 54ZM65 44L77 23 80 9 85 22 80 34Z" fill="#3e2740" />
      <path d="M65 44L85 22 103 35 84 31 70 53Z" fill="#ffd187" />
      <path d="M86 23L89 27 85 29 82 25Z" fill="#442646" />
      <path d="M34 43L61 40 59 57 44 63 31 56Z" fill="#712450" />
      <path fill="#ff9953" d="M41 18L15 40 53 37Z" />
      <path fill="#234574" d="M43 18H56L64 43 48 63 40 46Z" />
      <path fill="#ffcd91" d="M39 10H61L59 20 52 26 43 23Z" />
      <path fill="#332549" d="M39 11L49 13 46 20 41 22ZM53 16H58V18H53Z" />
      <path d="M24 33L41 18 42 34Z" fill="#eb5360" />
      <path d="M53 26L58 40 47 58 42 39Z" fill="#48becc" />
      <path fill="#3f436b" d="M36 13L49 1 70 13Z" />
      <path d="M32 12L49 0 55 10Z" fill="#6294d5" />
      <path d="M21 46L37 47V59L21 58Z" fill="#fff4d8" />
      <path d="M21 46L29 53 37 47" stroke="#c04a50" strokeWidth="1.5" fill="none" />
      <path stroke="#fff8d6" fill="none" strokeWidth="3" d="M53 25Q66 48 93 33" />
    </svg>
  );
}
const marks = ['◆', '▲', '●', '✚'],
  inks = ['#b0384e', '#3257af', '#267058', '#8846ac'];
const x = (i: number) => 15 + (i % 3) * 35,
  y = (i: number) => 15 + Math.floor(i / 3) * 35;
export function MessageMatch(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  return (
    <Arena
      run={run}
      theme="mail-route"
      status={'Map ' + (run.round + 1) + '/4 · ' + (s.budget - s.spent) + ' energy'}
      prompt={
        <>
          Satchel ·{' '}
          {s.mail.some((m) => m === 1) ? marks.filter((_, i) => s.mail[i] === 1).join(' ') : 'empty'}
          <small>Stone 1　 Dirt 2　 Rough 3</small>
        </>
      }
    >
      <div className="post-map">
        <svg viewBox="0 0 100 100">
          {s.edges.map(([a, b, c]) => (
            <g key={a + '-' + b}>
              <path
                d={`M${x(a)} ${y(a)}L${x(b)} ${y(b)}`}
                stroke={['', '#ffedc8', '#ad7447', '#35674a'][c]}
                strokeWidth="3"
                strokeDasharray={c === 1 ? '2.5 .3' : c === 2 ? 'none' : '2 1'}
              />
              <g transform={`translate(${(x(a) + x(b)) / 2} ${(y(a) + y(b)) / 2})`}>
                <circle r="3.6" fill="#244559" />
                <text y="1.8" textAnchor="middle" fontSize="5" fill="white">
                  {c}
                </text>
              </g>
            </g>
          ))}
        </svg>
        {range(9).map((i) => {
          const index = s.posts.indexOf(i),
            id = index >> 1,
            tower = index % 2 === 1,
            filled = index >= 0 && s.mail[id] < (tower ? 2 : 1),
            road = s.edges.find(([a, b]) => (a === i && b === s.node) || (b === i && a === s.node));
          return (
            <button
              key={i}
              style={{ left: x(i) + '%', top: y(i) + '%', color: inks[id] }}
              disabled={!road}
              className={filled ? (tower ? 'castle' : 'letter') : ''}
              onClick={() => send(i)}
              aria-label={
                'Post ' +
                (i + 1) +
                (filled ? (tower ? ' tower ' : ' letter ') + marks[id] : '') +
                (road ? ' costs ' + road[2] : '')
              }
            >
              {filled && tower && (
                <svg className="turret" viewBox="0 0 100 50" aria-hidden="true">
                  <path fill="currentColor" d="M0 48L15 13 30 43 50 1 70 43 85 13 100 48Z" />
                  <path fill="#fff6" d="M0 48L15 13V48ZM27 48L50 1V48ZM70 48L85 13V48Z" />
                  <path fill="#ffdc88" d="M0 45H100V50H0Z" />
                </svg>
              )}
              {filled ? <span>{marks[id]}</span> : s.node !== i ? '·' : ''}
              {filled && s.priority === id && <b>★</b>}
            </button>
          );
        })}
        <div
          className="rider"
          style={{
            left: x(s.node) + (s.posts.indexOf(s.node) % 2 === 1 ? (x(s.node) > 50 ? -10 : 10) : 0) + '%',
            top: y(s.node) + '%',
          }}
        >
          <Courier />
        </div>
      </div>
      <div className="tools">
        <button disabled={!s.history.length} onClick={() => send('undo')}>
          Undo
        </button>
        <button onClick={() => send('reset')}>Reset</button>
      </div>
    </Arena>
  );
}
