import { memo } from 'react';
import { brass, carve } from './carve';

// Each stone has a sunlit bevel, two broad faces and two shadow tones.
// Use its light face again in the matching patrol inlay.
const coral = ['#fff2c2', '#ffab80', '#ff705e', '#cf4562', '#89355d'] as const;
const sky = ['#f2ffff', '#a0ebff', '#5bbef3', '#4476c4', '#334587'] as const;
const orchid = ['#ffebf7', '#ffafe0', '#ed75c9', '#ab51a5', '#703c81'] as const;
const jade = ['#f4ffd0', '#a3faba', '#48d7ad', '#239698', '#235877'] as const;
const stones = [coral, sky, orchid, jade];
export const trail = stones.map((stone) => stone[1]);
const { sweep, gem } = carve(0.21, 0.26, 49);

function Rook() {
  return (
    <>
      {sweep(
        [
          [26, 24, 24],
          [48, 20, 20],
          [65, 25, 25],
        ],
        coral,
        8,
      )}
      <path d="M-13 61V50a5 6 0 0 1 10 0v12Z" fill="#833359" />
      <path d="M-13 61V50q0-6 5-6l-2 5v12Z" fill="#622e57" />
      <path d="M10 61V50q2-11 8-4v12Z" fill="#973255" />
      {sweep(
        [
          [25, 31, 31],
          [32, 31, 31],
          [35, 24, 24],
        ],
        brass,
        8,
      )}
      {sweep(
        [
          [16, 34, 34],
          [28, 34, 34],
          [31, 30, 30],
        ],
        coral,
        8,
      )}
      <path d="M-22 17L-12 12 8 11 22 15 12 20 -8 21Z" fill="#ad3d57" />
      {[-24, 0, 24].map((x) => (
        <g key={x}>
          {sweep(
            [
              [0, 11, 10, x, 5],
              [20, 11, 10, x, 5],
            ],
            coral,
            4,
          )}
        </g>
      ))}
    </>
  );
}
function Bishop() {
  return (
    <>
      {sweep(
        [
          [38, 16, 16],
          [51, 12, 12],
          [66, 24, 24],
        ],
        sky,
        8,
      )}
      {sweep(
        [
          [36, 26, 25],
          [41, 26, 25],
          [46, 16, 16],
        ],
        brass,
        8,
      )}
      {sweep(
        [
          [5, 4, 4],
          [19, 21, 21],
          [29, 24, 24],
          [37, 17, 17],
          [40, 9, 9],
        ],
        sky,
        8,
      )}
      <path fill="#384882" d="M18 13L23 20 1 35 -4 33Z" />
      <path fill="#d9ffff" d="M23 20L22 24 1 37 1 35Z" />
      {gem([0, 4, 0], 6, 6, brass, 6)}
    </>
  );
}
function Knight() {
  return (
    <>
      <path fill={orchid[4]} d="M-19 66L-5 39 7 22 29 31 37 64Z" />
      <path
        fill={orchid[2]}
        d="M-24 66L-9 48 -3 35 -18 42 -30 50 -39 39 -28 23 -25 14 -14 11 -11 -1 3 10 18 8 31 27 33 62Z"
      />
      <path fill={orchid[1]} d="M-39 39L-28 23 -25 14 -14 11 -11 -1 3 10 -13 16 -19 28 -32 41Z" />
      <path fill={orchid[0]} d="M-25 14L-14 11 -11 -1 -10 12 -20 17 -28 23Z" />
      <path fill={orchid[3]} d="M-20 30L-7 19 5 26 0 38 -18 42 -30 50 -32 41Z" />
      <path fill={orchid[4]} d="M-18 42L-6 32 0 38Z" />
      <path fill={orchid[1]} d="M-24 66L-9 48 -3 35 5 26 10 39 -5 57Z" />
      <path fill={orchid[3]} d="M-6 64L10 39 5 26 3 10 20 19 29 55 33 65Z" />
      <path fill={orchid[4]} d="M-1 9L15 4 30 13 38 27 30 26 39 43 30 41 38 59 26 62 17 24Z" />
      <path fill={orchid[1]} d="M-1 9L15 4 30 13 15 11Z" />
      <path fill={orchid[0]} d="M-28 28L-16 40 -20 44 -32 33Z" />
      <path fill={brass[1]} d="M-14 44L1 33 0 12 6 12 7 36 -7 51 -19 57Z" />
      <path fill={brass[3]} d="M-7 51L7 36 7 41 -8 55 -19 57Z" />
      <path fill="#542958" d="M-22 22L-9 18 -14 25 -20 26ZM-34 39L-30 36 -31 42Z" />
      {gem([-1, 29, 16], 6, 6, brass, 6)}
    </>
  );
}
function Queen() {
  return (
    <>
      {sweep(
        [
          [32, 18, 18],
          [48, 13, 13],
          [65, 25, 25],
        ],
        jade,
        8,
      )}
      {sweep(
        [
          [31, 26, 26],
          [38, 26, 26],
          [41, 19, 19],
        ],
        brass,
        8,
      )}
      <path fill={jade[4]} d="M-28 13L-16 19 -13 4 0 16 14 4 18 20 28 13 20 35 -22 35Z" />
      <path fill={jade[1]} d="M-32 9L-14 23 0 1 14 23 32 9 22 34 0 40 -22 34Z" />
      <path fill={jade[2]} d="M-32 9L-14 23 -10 37 -22 34ZM0 1L14 23 10 37 0 40Z" />
      <path fill={jade[3]} d="M32 9L22 34 10 37 14 23Z" />
      <path fill="#fff7cb" d="M-8 26L0 14 8 26 0 35Z" />
      <path fill="#e99751" d="M0 14L8 26 0 35Z" />
      {[-31, 0, 31].map((x) => (
        <g key={x}>{gem([x, x ? 8 : 2, 0], 5, 5, brass, 6)}</g>
      ))}
    </>
  );
}
const crowns = [Rook, Bishop, Knight, Queen];
export const Chessman = memo(function Chessman({ kind }: { kind: number }) {
  const stone = stones[kind],
    Crown = crowns[kind];
  return (
    <g transform="scale(.55) translate(0 -46)">
      <ellipse cx="3" cy="84" rx="36" ry="10" fill="#19173c88" />
      {sweep(
        [
          [73, 35, 35],
          [81, 35, 35],
          [85, 31, 31],
        ],
        stone,
        8,
      )}
      {sweep(
        [
          [68, 30, 30],
          [72, 35, 35],
          [75, 35, 35],
        ],
        brass,
        8,
      )}
      {sweep(
        [
          [60, 22, 22],
          [67, 31, 31],
          [71, 31, 31],
        ],
        stone,
        8,
      )}
      <Crown />
    </g>
  );
});

export const CourtKey = memo(function CourtKey() {
  return (
    <>
      <ellipse cx="2" cy="22" rx="17" ry="3" fill="#241d4b66" />
      <g transform="scale(.91) rotate(43)">
        <path fill="#bd5b40" d="M-4 -5H5V12H14V18H5V22H15V30H-4Z" />
        <path fill="#ffcd60" d="M-5 -8H4V9H13V15H4V19H14V26H-5Z" />
        <path fill="#fff9c3" d="M-5 -4H-1V26H-5ZM4 9H13V11H4ZM4 19H14V21H4Z" />
        <path fill="#f39a44" d="M1 -4H4V26H1Z" />
        <path fill="#ffe28a" d="M-8 1H7V5H-8Z" />
        <path fill="#ffeeb6" d="M-8 1H1L-2 5H-8Z" />
        <path
          fill="#b05a41"
          fillRule="evenodd"
          d="M-7 -25H7L16 -16V-4L7 4H-7L-16 -4V-16ZM-3 -18L-8 -13V-8L-3 -4H3L8 -8V-13L3 -18Z"
        />
        <path
          fill="#ffcb59"
          fillRule="evenodd"
          d="M-7 -28H7L16 -19V-7L7 1H-7L-16 -7V-19ZM-3 -21L-8 -16V-10L-3 -6H3L8 -10V-16L3 -21Z"
        />
        <path fill="#fff7bf" d="M-16 -19L-7 -28H7L3 -21H-3L-8 -16ZM-16 -7L-8 -10 -3 -6 -7 1Z" />
        <path fill="#ee913a" d="M16 -19V-7L8 -10V-16ZM-7 1L-3 -6H3L7 1Z" />
        <path fill="#fff" d="M-14 -27L-13 -22 -8 -21 -13 -20 -14 -15 -15 -20 -20 -21 -15 -22Z" />
      </g>
    </>
  );
});

export const Arch = memo(function Arch({ locked }: { locked: boolean }) {
  return (
    <>
      <path fill="#20183f" d="M-21 22V-8L-14 -18 0 -24 20 -12 22 22Z" />
      <path
        fill="#c06b59"
        d="M-21 20V-7Q-21 -23 0 -26Q23 -22 23 -6V21H13V-5Q13 -15 0 -17Q-10 -15 -10 -5V21Z"
      />
      <path
        fill="#ffe095"
        d="M-23 19V-9Q-23 -23 0 -28Q20 -23 20 -8V19H12V-7Q12 -16 0 -20Q-15 -16 -15 -7V19Z"
      />
      <path fill="#fff6c6" d="M-23 18V-9Q-23 -23 0 -28L-4 -19Q-15 -15 -15 -7V-3Z" />
      <path fill="#ee9947" d="M-6 -24L0 -30 6 -24 0 -16Z" />
      <path fill="#fff9cb" d="M-6 -24L0 -30V-16Z" />
      <path fill="#ce8053" d="M-24 -4H-13V1H-24ZM10 -4H22V1H10ZM-25 15H23V24H-25Z" />
      <path fill="#ffdf9f" d="M-24 -5H-13V-2H-24ZM10 -5H22V-2H10ZM-25 15H23V18H-25ZM-28 21H26V25H-28Z" />
      {locked ? (
        <g>
          <path stroke="#ad7a64" strokeWidth="2.5" d="M-7 -11V13M0 -16V13M7 -11V13M-11 0H11" />
          <path fill="#ffe395" d="M0 -8L7 0 0 8 -7 0Z" />
          <path stroke="#5a3655" strokeWidth="3" strokeLinecap="round" d="M0 -2V2" />
        </g>
      ) : (
        <path fill="#fffac1" d="M0 -10L2 -2 7 0 2 2 0 10 -2 2 -7 0 -2 -2Z" />
      )}
    </>
  );
});
export const Pillar = memo(function Pillar() {
  return (
    <>
      <path fill="#212245" d="M-22 17V-14L-12 -21H12L22 -14V17L12 23H-12Z" />
      <path fill="#35355b" d="M-22 -12L-11 -5H11L22 -12V12L11 19H-11L-22 12Z" />
      <path fill="#545280" d="M-22 -12L-11 -5V19L-22 12Z" />
      <path fill="#222249" d="M11 -5L22 -12V12L11 19Z" />
      <path fill="#9690bd" d="M-23 -15L-11 -23H11L23 -15V-10L11 -2H-11L-23 -10Z" />
      <path fill="#655f93" d="M-21 -15L-11 -22H11L21 -15 -11 -5Z" />
      <path fill="#45466e" d="M21 -15V-12L11 -5H-11Z" />
      <path fill="#aaa3ca" d="M0 -19L9 -14 0 -9 -9 -14Z" />
      <path fill="#222249" d="M-5 18V11a5 5 0 0 1 10 0V18Z" />
    </>
  );
});
