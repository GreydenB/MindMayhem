import { memo } from 'react';
import { brass, carve } from './carve';
import { range } from '../engine';
const { sweep } = carve(0.16, 0.24, 46);
const paints = [
  ['#c1fff2', '#7fefdc', '#36beb8', '#277992', '#29496b'],
  ['#fff2cd', '#ffc29a', '#ff8168', '#d24656', '#822948'],
  ['#ffebff', '#edc2fc', '#b095ec', '#7966be', '#543f87'],
  ['#fffbd3', '#ffde87', '#ffad4b', '#ee7146', '#ae4357'],
] as const;
export const Vessel = memo(function Vessel({ kind }: { kind: number }) {
  const glaze = paints[kind % 4],
    rim = [38, 18, 18, 20, 13, 22, 12, 35, 10, 37, 13, 32][kind];
  const width = [36, 31, 34, 40, 27, 36, 25, 34, 30, 34, 34, 35][kind];
  const neck = [38, 23, 14, 19, 26, 18, 30, 33, 15, 20, 15, 30][kind];
  const y = [39, 11, 7, 17, 6, 4, 11, 32, 4, 10, 6, 21][kind];
  const shoulder = y + (84 - y) * 0.47;
  return (
    <svg viewBox="-50 -3 100 101" aria-hidden="true">
      <ellipse cy="87" rx="32" ry="6" fill="#39173742" />
      {sweep(
        [
          [76, 17, 17],
          [83, 22, 22],
          [88, 22, 22],
        ],
        brass,
        10,
      )}
      {[1, 7].includes(kind) && (
        <path d="M10 32C51 2 56 60 25 62" stroke={glaze[2]} strokeWidth="8" fill="none" />
      )}
      {sweep(
        [
          [y, rim, rim],
          [y + 7, neck, neck],
          [shoulder, width, width],
          [shoulder + 6, width, width],
          [82, 17, 17],
        ],
        glaze,
        12,
      )}
      {sweep(
        [
          [shoulder, width + 0.4, width + 0.4],
          [shoulder + 5, width + 0.4, width + 0.4],
        ],
        brass,
        12,
      )}
      {range(5).map((i) => (
        <path
          key={i}
          fill={glaze[0]}
          transform={
            'translate(' + (i - 2) * width * 0.38 + ' ' + (shoulder + width * 0.24 - (i - 2) ** 2) + ')'
          }
          d="M0 -7L3 -2 0 2 -3 -2Z"
        />
      ))}
      {sweep(
        [
          [y - 3, rim + 2, rim + 2],
          [y + 2, rim + 2, rim + 2],
        ],
        brass,
        12,
      )}
      <ellipse cy={y - 3 + (46 - y) * 0.03} rx={rim - 3} ry={rim * 0.18} fill={glaze[4]} />
    </svg>
  );
});

export const Workshop = memo(function Workshop({
  count,
  active,
  customer,
}: {
  count: number;
  active: number;
  customer: number;
}) {
  return (
    <svg viewBox="0 0 520 144" className="scene-art workshop" aria-hidden="true">
      <rect width="520" height="144" fill="#6e3e59" />
      {range(18).map((i) => (
        <path key={i} d={'M' + 30 * i + ' 0v130'} stroke="#ffaf6840" strokeWidth="27" />
      ))}
      <path fill="#e38a62" d="M0 114H520V144H0Z" />
      <path
        d="M0 144L220 111H298L520 144M260 112V144M0 125H520"
        stroke="#9d5161"
        strokeWidth="2"
        fill="none"
      />
      <path d="M20 18H145V117H20Z" fill="#53324e" />
      <path d="M13 63H151M13 114H151" stroke="#e89868" strokeWidth="8" />
      {range(6).map((i) => (
        <g key={i} transform={'translate(' + (20 + (i % 3) * 40) + ' ' + (19 + Math.floor(i / 3) * 51) + ')'}>
          <svg width="42" height="42">
            <Vessel kind={(i + 2) % 6} />
          </svg>
        </g>
      ))}
      {range(count).map((i) => (
        <g
          key={i}
          transform={
            'translate(' +
            (count === 1 ? 249 : 203 + i * 108) +
            ' 127) scale(' +
            (count === 1 ? 1 : 0.79) +
            ')'
          }
        >
          <path d="M-21 -80V-131H19V-80" fill="#683449" />
          <path d="M-64 0V-70L-33 -104H32L64 -70V0Z" fill="#a84d49" />
          <path d="M-64 -70L-33 -104H32L64 -70Z" fill="#ffab6b" />
          <path
            d="M-64 -70H64M-64 -45H64M-64 -20H64M-32 -70V-45M32 -70V-45M-52 -45V-20M52 -45V-20"
            stroke="#743048"
            strokeWidth="3"
          />
          <path d="M-40 0V-39Q0 -94 40 -39V0Z" fill="#432642" stroke="#ffce7b" strokeWidth="6" />
          <g className="fire" opacity={active & (1 << i) ? 1 : 0.48}>
            <path fill="#ff683c" d="M-32 -6V-28L-19 -18 -8 -51 5 -29 21 -41 32 -7Z" />
            <path fill="#ffe887" d="M-21 -5L-13 -24 0 -12 12 -31 26 -5Z" />
          </g>
          <path fill="#75394a" d="M-73 -6H74L68 6H-68Z" />
        </g>
      ))}
      <path fill="#ffe1a0" d="M384 93V16H502V93Z" />
      <path d="M444 16V92M384 53H502" stroke="#8e4951" strokeWidth="6" />
      <g className="collector" key={customer}>
        <path d="M427 127L431 69 469 69 477 127Z" fill={paints[customer % 4][2]} />
        <path d="M445 70H469L477 127H460Z" fill={paints[customer % 4][3]} />
        <path d="M427 40L448 23 472 39 465 65 449 76 430 64Z" fill="#ffb583" />
        <path d="M425 40L433 24 456 20 474 38 470 55 455 38 426 49Z" fill="#492846" />
        <circle cx="437" cy="53" r="2.6" />
        <circle cx="454" cy="53" r="2.6" />
        <path d="M441 61Q446 66 451 61" fill="none" stroke="#914352" strokeWidth="2" />
        <g transform="translate(399 67)">
          <svg width="51" height="51">
            <Vessel kind={customer} />
          </svg>
        </g>
        <path d="M439 104L463 86" stroke="#ffb583" strokeWidth="11" strokeLinecap="round" />
      </g>
      <path d="M367 116H520V144H367Z" fill="#915053" />
      <path fill="#ffb176" d="M359 112H520V121H359Z" />
    </svg>
  );
});
