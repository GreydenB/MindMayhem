import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { rules } from './rules/Alchemist';
import './Alchemist.css';
import { useId } from 'react';
export function Flask({ b = [2, 0, 2, 0] }: { b?: number[] }) {
  const id = useId(),
    [color, shape, fill, mark] = b;
  const d = [
    'M31 21V32C-4 57 7 91 40 91S84 57 49 32V21Z',
    'M31 21V41L11 79Q7 92 22 92H58Q73 92 69 79L49 41V21Z',
    'M31 21V35L15 45V82L23 92H57L65 82V45L49 35V21Z',
  ][shape];
  return (
    <svg viewBox="0 0 80 100">
      <defs>
        <clipPath id={id}>
          <path d={d} />
        </clipPath>
      </defs>
      <path fill="#c78860" d="M28 5H52L49 21H31Z" />
      <path fill="#f8c699" d="M28 5H52V10H28Z" />
      <path fill="#c5f6ff55" stroke="#cde8ff" strokeWidth="3" d={d} />
      <g clipPath={'url(#' + id + ')'}>
        <rect
          y={69 - fill * 9}
          width="80"
          height="66"
          fill={['#fc657d', '#ffac47', '#9cee78', '#4ce2d9', '#4f9fff', '#c77afe'][color]}
        />
        <path d={'M10 ' + (69 - fill * 9) + 'h61'} stroke="#fff9" strokeWidth="2" />
        <path fill="#edfbff48" d="M16 82L35 93 22 41 10 57Z" />
        <path fill="#15296155" d="M44 21L51 65 35 98H80V21Z" />
        <path stroke="#fff9" strokeWidth="4" d="M18 73L29 46" />
      </g>
      <path stroke="#fbe1a1" strokeWidth="7" d="M25 20H55" />
      <path fill="#d99456" d="M40 16H55V24H40ZM43 5H52L49 16H43Z" />
      <path fill="#283054" stroke="#ffdfa6" strokeWidth="1.5" d="M40 49L55 63 40 77 25 63Z" />
      <path
        fill="#fff1c2"
        d={['M40 54L47 63 40 72 33 63Z', 'M31 61H49V65H31Z', 'M38 54H42V72H38ZM31 61H49V65H31Z'][mark]}
      />
    </svg>
  );
}
export function Alchemist(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  return (
    <Arena
      theme="alchemy"
      run={run}
      prompt={
        {
          study: 'Study the shelf',
          shut: 'Shutters closed',
          find: 'Which bottle changed?',
          review: 'Remember the new shelf',
        }[s.phase]
      }
    >
      <div
        className="apothecary"
        style={{
          gridTemplateColumns:
            'repeat(' + (s.bottles.length > 8 ? 4 : Math.ceil(s.bottles.length / 2)) + ',1fr)',
        }}
        data-shut={s.phase === 'shut'}
      >
        {s.bottles.map((b, i) => (
          <button
            key={i}
            aria-label={'Bottle ' + (i + 1)}
            disabled={s.phase !== 'find'}
            data-changed={s.phase === 'review' && i === s.target}
            onClick={() => send(i)}
          >
            <Flask b={b} />
          </button>
        ))}
      </div>
      {run.untimed && s.phase === 'study' && (
        <button className="btn btn-primary" onClick={() => send('ready')}>Close shutters</button>
      )}
    </Arena>
  );
}
