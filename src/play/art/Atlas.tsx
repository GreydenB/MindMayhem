import { memo } from 'react';
import { range } from '../engine';

export function Tent() {
  return (
    <svg viewBox="0 0 110 100">
      <path fill="#864753" d="M4 78L43 56 105 75 62 96Z" />
      <path fill="#ffd088" d="M4 77L36 20 66 93Z" />
      <path fill="#9c5150" d="M36 20L77 11 105 74 66 93Z" />
      <path fill="#f59555" d="M36 20L77 11 85 64 66 93Z" />
      <path fill="#fff2bc" d="M4 77L36 20 37 68Z" />
      <path fill="#522d48" d="M19 81L36 36 51 89Z" />
      <path d="M33 12L72 93M41 9L4 84" stroke="#75354a" strokeWidth="3" />
      <path fill="#f16454" d="M39 9L64 2 59 10 66 14 39 17Z" />
    </svg>
  );
}

function Pine() {
  return (
    <g>
      <path d="M-2 2H2V-8H-2Z" fill="#814a43" />
      <path d="M0 -39L-9 -18H-5L-13 -6 0 -3 13 -6 5 -18H9Z" fill="#30716a" />
      <path d="M0 -39L-9 -18H-5L-13 -6 0 -3Z" fill="#78a16d" />
    </g>
  );
}
const course = [
  [62, 130],
  [174, 91],
  [248, 131],
  [323, 78],
  [400, 106],
  [464, 48],
];
const river = 'M-30 155L' + course.map((p) => p.join(' ')).join(' ') + ' 530 10';
export const Atlas = memo(function Atlas({
  progress,
  camps,
  sail,
}: {
  progress: number;
  camps: number;
  sail: boolean;
}) {
  const position = progress * (course.length - 1);
  const leg = Math.floor(position),
    f = position - leg;
  const [x, y] = course[leg].map((v, i) => v + (course[Math.min(5, leg + 1)][i] - v) * f);
  return (
    <svg className="scene-art atlas" viewBox="0 0 520 175" aria-label="The Glasswater route">
      <rect width="520" height="175" fill="#f1d099" />
      <path d="M0 0H520L386 60 193 21 0 136Z" fill="#ffebb2" />
      <path d="M0 40L183 18 260 152 483 52 520 169 0 175Z" fill="#dda873" opacity=".32" />
      {range(8).map((i) => (
        <g
          key={i}
          transform={
            'translate(' +
            (94 + 42 * i) +
            ' ' +
            (67 + ((i * 17) % 35)) +
            ') scale(' +
            (i % 2 ? 0.65 : 0.93) +
            ')'
          }
        >
          <path d="M-58 0L0 -68 54 -2 5 5Z" fill="#bf825f" />
          <path d="M-58 0L0 -68 -8 -24 9 -5Z" fill="#ebad77" />
          <path d="M-26 -38L0 -68 21 -42 4 -48 -1 -34 -9 -44Z" fill="#fff4d3" />
        </g>
      ))}
      <g transform="translate(46 40)">
        <circle r="22" fill="none" stroke="#995143" />
        <circle r="16" fill="none" stroke="#995143" />
        <path d="M0 -28L7 -6 25 0 7 6 0 28 -7 6 -25 0 -7 -6Z" fill="#fff5d6" />
        <path d="M0 -28L7 -6 0 0 -7 6 -25 0 -7 -6Z" fill="#a14f44" />
        <circle r="4" fill="#854353" />
      </g>
      {range(34).map((i) => (
        <g
          key={i}
          transform={
            'translate(' +
            ((i * 63) % 507) +
            ' ' +
            (i % 3 === 0 ? 111 - (i % 28) : 167 - (i % 27)) +
            ') scale(' +
            (i % 2 ? 0.56 : 0.86) +
            ')'
          }
        >
          <Pine />
        </g>
      ))}
      <path d={river} fill="none" stroke="#fff0bd" strokeWidth="29" strokeLinejoin="round" />
      <path d={river} fill="none" stroke="#56adac" strokeWidth="23" strokeLinejoin="round" />
      <path
        d={river}
        fill="none"
        stroke="#94e4d5"
        strokeWidth="3"
        strokeDasharray="12 13"
        className="current"
      />
      {course.map(([cx, cy], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r="5"
          stroke="#fff8ca"
          strokeWidth="2"
          fill={position >= i ? '#bd4846' : '#466077'}
        />
      ))}
      {range(camps + 1).map((i) => (
        <g key={i} transform={'translate(' + (62 + i * 98) + ' ' + (i === 1 ? 77 : 111) + ')'}>
          <svg width="60" height="58">
            <Tent />
          </svg>
        </g>
      ))}
      <g transform="translate(453 53)" opacity={progress === 1 ? 1 : 0.62}>
        <path d="M-39 0V-10H-27V-22H-17V-34H17V-22H27V-10H39V0Z" fill="#bd7046" />
        <path d="M-39 0L0 -8 39 0 0 8Z" fill="#774050" />
        <path d="M-12 2L-4 -36H5L12 2Z" fill="#ffd779" />
        <path d="M-22 -34L0 -50 22 -34Z" fill="#427e72" />
      </g>
      <g style={{ transform: 'translate(' + x + 'px,' + y + 'px)', transition: 'transform .8s ease-in-out' }}>
        <g className="canoe">
          {sail && <path fill="#fffbd7" stroke="#ac6547" d="M0 -2V-37L20 -11H0Z" />}
          <path d="M-30 -8L-6 -4 28 -10 16 5 -10 7 -23 3Z" fill="#793749" />
          <path d="M-30 -8L-6 -4 28 -10 5 0 -19 -1Z" fill="#ffb954" />
          <path d="M-4 -10L-8 6 -16 15" stroke="#b65933" strokeWidth="4" />
        </g>
      </g>
    </svg>
  );
});
