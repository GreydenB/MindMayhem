import { memo } from 'react';
import { brass, carve, lilac, midnight, porcelain } from './carve';

const skins = [
  ['#ffefc7', '#ffd39e', '#f6a27b', '#d67566', '#955165'],
  ['#fee1b7', '#ebad79', '#be705a', '#924755', '#663450'],
  ['#ffe2be', '#e1a379', '#ac655a', '#733d4c', '#47283f'],
] as const;
const coral = ['#ffe2a9', '#ff9c68', '#e35c5b', '#ad405c', '#752c56'] as const;
const pine = ['#ccfff1', '#78e0ce', '#36b2b2', '#267584', '#214267'] as const;
const auburn = ['#ffc46c', '#f07b4a', '#bd4e3b', '#7a3144', '#452139'] as const;
const clothing = [pine, coral, lilac, brass, porcelain, midnight] as const;
const hair = [midnight, auburn, midnight, porcelain, midnight, brass] as const;
export const Diner = memo(function Diner({ seat }: { seat: number }) {
  const { sweep, gem, face, line } = carve(seat % 2 ? -0.22 : 0.22, 0.12, 55);
  const tone = clothing[seat],
    skin = skins[[1, 0, 2, 1, 0, 2][seat]],
    locks = hair[seat];
  return (
    <svg viewBox="-51 -3 102 116" className="guest" aria-hidden="true">
      {seat === 1 &&
        sweep(
          [
            [38, 30, 26, 0, -8],
            [82, 35, 26, 0, -8],
          ],
          locks,
        )}
      {sweep(
        [
          [66, 12, 12],
          [80, 34, 25],
          [108, 43, 28],
        ],
        tone,
      )}
      {sweep(
        [
          [65, 14, 13],
          [71, 25, 18],
          [76, 25, 19],
          [81, 19, 20],
        ],
        seat === 4 ? lilac : porcelain,
      )}
      {face(tone[3], [-22, 74, 12], [1, 95, 28], [22, 74, 12], [0, 81, 24])}
      {gem([0, 82, 25], 4, 5, brass)}
      {sweep(
        [
          [19, 12, 14],
          [26, 25, 25],
          [45, 29, 27],
          [57, 25, 23],
          [68, 15, 15, 0, 4],
          [70, 9, 12, 0, 4],
        ],
        skin,
      )}
      {seat !== 5 &&
        [-1, 1].map((k) => (
          <g key={k}>
            {line('#412848', 2.5, [k * 8, 48, 26], [k * 13, 47, 25])}
            {seat === 1 || seat === 2 ? gem([k * 26, 56, 5], 3, 5, brass) : null}
          </g>
        ))}
      {seat === 0 && (
        <>
          {sweep(
            [
              [14, 14, 16],
              [22, 27, 26],
              [36, 31, 30],
            ],
            locks,
          )}
          {face(locks[2], [-31, 34, 1], [-24, 30, 17], [-25, 53, 14])}
          {face(locks[1], [-18, 29, 19], [20, 27, 23], [0, 41, 27])}
          {gem([-9, 11, -4], 12, 11, locks)}
          {sweep(
            [
              [17, 11, 12, -9],
              [20, 13, 13, -9],
            ],
            brass,
          )}
        </>
      )}
      {seat === 1 && (
        <>
          {sweep(
            [
              [12, 10, 14],
              [19, 26, 23],
              [29, 31, 29],
              [36, 31, 30],
            ],
            locks,
          )}
          {face(locks[2], [-26, 29, 18], [19, 23, 22], [-26, 50, 15])}
          {face(locks[3], [11, 28, 24], [30, 31, 12], [26, 52, 16])}
          {gem([20, 25, 19], 6, 6, brass)}
        </>
      )}
      {seat === 2 && (
        <>
          {sweep(
            [
              [5, 7, 7, 5],
              [18, 25, 25],
              [34, 30, 30],
            ],
            pine,
          )}
          {sweep(
            [
              [29, 31, 29],
              [35, 32, 30],
              [38, 31, 29],
            ],
            brass,
          )}
          {gem([6, 5, -1], 5, 5, brass)}
        </>
      )}
      {seat === 3 && (
        <>
          {sweep(
            [
              [18, 21, 20],
              [28, 30, 29],
              [36, 28, 28],
            ],
            locks,
          )}
          {sweep(
            [
              [11, 13, 13, 6],
              [20, 34, 27],
              [26, 32, 27],
            ],
            coral,
          )}
          {face(locks[2], [-24, 53, 16], [-1, 61, 25], [24, 54, 15], [6, 74, 15])}
        </>
      )}
      {seat === 4 && (
        <>
          {gem([22, 23, -6], 15, 15, locks)}
          {gem([-22, 23, -6], 15, 15, locks)}
          {sweep(
            [
              [12, 14, 15],
              [26, 30, 29],
              [38, 31, 30],
            ],
            locks,
          )}
          {face(locks[0], [-20, 30, 25], [14, 32, 29], [-8, 43, 27])}
          {gem([-24, 33, 15], 5, 6, coral)}
        </>
      )}
      {seat === 5 && (
        <>
          {sweep(
            [
              [35, 29, 28],
              [47, 29, 28],
            ],
            midnight,
          )}
          {sweep(
            [
              [8, 5, 6],
              [27, 26, 23],
              [34, 36, 32],
            ],
            brass,
          )}
          {sweep(
            [
              [29, 35, 34],
              [35, 42, 39],
            ],
            locks,
          )}
          {line('#ffeabc', 2, [-11, 43, 26], [-7, 43, 26])}
          {line('#ffeabc', 2, [11, 43, 26], [7, 43, 26])}
        </>
      )}
    </svg>
  );
});
