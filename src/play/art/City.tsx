import { memo } from 'react';
import { range } from '../engine';

export const labels = ['Harbor', 'Theater', 'Station', 'Museum', 'Market'];
const sites = [
  [1, 11],
  [3, 3],
  [11, 1],
  [13, 9],
  [7, 13],
];
const faces = ['#a39dea', '#ffab8c', '#74dfd6', '#e6deaf', '#ffbf65'];
const tiles = ['#7579eb', '#f46b76', '#379ac7', '#77ad88', '#ee6a49'];

// Project the city from the same angle as the library's tower miniatures.
function base(x: number, y: number) {
  return 'translate(' + (450 + (x - y) * 26) + ' ' + (116 + (x + y) * 13) + ')';
}
function Terrace({
  w,
  h,
  top,
  left,
  right,
}: {
  w: number;
  h: number;
  top: string;
  left: string;
  right: string;
}) {
  const d = w / 2;
  return (
    <>
      <path d={`M0 0L${w} ${-d} 0 ${-w} ${-w} ${-d}Z`} fill={top} />
      <path d={`M0 0L${-w} ${-d}v${h}L0 ${h}Z`} fill={left} />
      <path d={`M0 0L${w} ${-d}v${h}L0 ${h}Z`} fill={right} />
    </>
  );
}

export const Tower = memo(function Tower({ i = 0, on = true }: { i?: number; on?: boolean }) {
  const lit = on ? '#fff7af' : '#39325b';
  return (
    <svg viewBox="-50 -117 100 132" aria-hidden="true">
      <Terrace w={49} h={9} top="#ffefc8" left="#c87d80" right="#5c5896" />
      <g transform="translate(0 -51)">
        <Terrace w={37} h={43} top="#fff6cd" left={faces[i]} right="#6d649b" />
        <path d="M0 0L37 -18V25L0 43Z" fill={faces[i]} opacity=".28" />
        {[-1, 1].map((k) => (
          <g key={k} transform={`scale(${k} 1) skewY(-26.565)`}>
            <path fill={lit} d="M5 7H31V13H5ZM6 22H11V31H6ZM27 22H32V31H27Z" />
            <path fill="#363260" d="M13 42V26A6 6 0 0 1 25 26V42Z" />
            <path fill={lit} opacity=".65" d="M18 40V25L20 22 23 26V40Z" />
          </g>
        ))}
        <Terrace w={41} h={5} top="#fff5cd" left="#ffd29a" right="#968fc8" />
        {i === 0 && (
          <>
            <path fill="#fff5d4" d="M-18 -19L-13 -53H13L18 -19 0 -10Z" />
            <path fill="#e76064" d="M-15 -39L0 -31 15 -39 16 -30 0 -22 -16 -30Z" />
            <path fill="#5c477874" d="M0 -10V-55H13L18 -19Z" />
            <path fill={lit} d="M-13 -51V-62H13V-51L0 -45Z" />
            <path fill="#ff8263" d="M-17 -59L0 -71 17 -59 0 -52Z" />
          </>
        )}
        {i === 1 && (
          <>
            <path fill={tiles[i]} d="M-32 -19L-27 -39 -14 -47 0 -60 14 -47 27 -39 32 -19 0 -4Z" />
            <path fill="#ffab76" d="M-32 -19L-27 -39 -14 -47 0 -60 -10 -32 0 -4Z" />
            <path fill="#b34264" d="M0 -60L14 -47 27 -39 32 -19 0 -4 14 -28Z" />
            <path fill="#fff5bf" d="M0 -72L5 -63 0 -56 -5 -63Z" />
          </>
        )}
        {i === 2 && (
          <>
            <g transform="translate(0 -37)">
              <Terrace w={22} h={28} top="#ffe7ae" left="#78dace" right="#437dad" />
            </g>
            <path fill={tiles[i]} d="M-27 -49L0 -71 27 -49 0 -37Z" />
            <path fill="#81faef" d="M-27 -49L0 -71V-37Z" />
            <circle cx="-11" cy="-28" r="8" fill={lit} />
            <path stroke="#353d72" strokeWidth="2" fill="none" d="M-11 -34V-28L-7 -26" />
          </>
        )}
        {i === 3 && (
          <>
            <path d="M-28 -18V-41H28V-18L0 -5Z" fill="#8f7992" />
            <path
              stroke="#ffdaa9"
              strokeWidth="5"
              d="M-24 -34V-16M-14 -28V-12M-3 -23V-6M9 -25V-10M20 -31V-16"
            />
            <path d="M-40 -38L0 -60 40 -38 0 -17Z" fill={tiles[i]} />
            <path d="M-40 -38L0 -60V-17Z" fill="#9eeecc" />
            <path d="M-40 -38L0 -17 40 -38" fill="none" stroke="#ffebcc" strokeWidth="4" />
          </>
        )}
        {i === 4 && (
          <>
            <path fill={tiles[i]} d="M-39 -20L0 -60 39 -20 0 -2Z" />
            <path fill="#ffbe59" d="M-39 -20L0 -60V-2Z" />
            <path d="M-24 -13L0 -60 23 -13 14 -9 0 -60 -14 -9Z" fill="#fff2b7" />
            <path d="M0 -60V-76L22 -70 0 -65" fill="#f54d69" stroke="#ffda89" strokeWidth="2" />
          </>
        )}
      </g>
    </svg>
  );
});

const windows = ['#fcce91', '#86cce8', '#ffedac', '#93f8dc'];
const stone = ['#727daa', '#9b81ad', '#a0759e', '#698bae', '#d58a87'];
function House({ seed }: { seed: number }) {
  const height = 18 + (seed % 6) * 9,
    roof = seed % 4 === 0;
  return (
    <g transform={'translate(0 ' + (-height - 6) + ')'}>
      <Terrace w={21} h={height} top="#dcd3d7" left={stone[seed % 5]} right="#484776" />
      <path fill="#292b5a44" d={`M0 ${height}l20 -10v-8l-20 10Z`} />
      {[-1, 1].map((k) => (
        <g key={k} transform={`scale(${k} 1) skewY(-26.565)`}>
          <path
            fill={windows[seed % 4]}
            opacity={k === 1 ? 0.94 : 0.7}
            d={range(Math.floor(height / 10))
              .map(
                (i) =>
                  `M4 ${4 + i * 10}h${(i + seed) % 3 ? 5 : 12}v4H4Z` +
                  ((i + seed) % 3 === 1 ? `M12 ${4 + i * 10}h5v4h-5Z` : ''),
              )
              .join('')}
          />
        </g>
      ))}
      {roof ? (
        <>
          <path d="M-23 -10L0 -38 23 -10 0 1Z" fill="#a95079" />
          <path d="M-23 -10L0 -38V1Z" fill="#ff9574" />
        </>
      ) : (
        <g transform="translate(0 -11)">
          <Terrace w={10} h={6} top="#f7dfbf" left="#ad99be" right="#626796" />
        </g>
      )}
    </g>
  );
}

function Park() {
  return (
    <>
      <path d="M-18 -12L-8 -54 2 -12 -8 -8Z" fill="#5cd6be" />
      <path d="M-8 -54L2 -12 -8 -8Z" fill="#287695" />
      <path d="M-1 -8L9 -36 20 -8 9 -3Z" fill="#ffbc65" />
      <path d="M9 -36L20 -8 9 -3Z" fill="#dc685a" />
    </>
  );
}

const lots = range(256)
  .map((i) => [i % 16, Math.floor(i / 16)])
  .sort(([x, y], [u, v]) => x + y - u - v);
const Streets = memo(function Streets() {
  return (
    <>
      <path d="M25 298L450 85 875 298 450 521Z" fill="#191843" opacity=".48" transform="translate(0 46)" />
      <g transform="translate(450 506)">
        <Terrace w={416} h={28} top="#393e72" left="#666da0" right="#313461" />
        <Terrace w={416} h={6} top="#3c4875" left="#d78e95" right="#948fc2" />
      </g>
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(450 506) scale(${k} 1) skewY(-26.565)`}>
          {range(16).map((i) => (
            <path key={i} d={`M${i * 26 + 6} 28V20a7 7 0 1 1 14 0V28Z`} fill="#20234c" />
          ))}
        </g>
      ))}
      {lots.map(([x, y]) => {
        const street = x % 4 === 3 || y % 4 === 3;
        const seed = (x * 67 + y * 43 + x * y * 23) % 113;
        return (
          <g key={x + '-' + y} transform={base(x, y)}>
            {street ? (
              <path
                d={x % 4 === 3 ? 'M-14 -6L14 -20' : 'M-14 -20L14 -6'}
                stroke="#ffe8b5"
                strokeDasharray="7 5"
                strokeWidth="2"
                opacity=".66"
              />
            ) : (
              <Terrace w={26} h={4} top="#8284a8" left="#b6a0ad" right="#514b7a" />
            )}
            {street && seed % 7 === 0 && <path d="M-9 -13L3 -19 12 -14 0 -8Z" fill={windows[seed % 4]} />}
          </g>
        );
      })}
    </>
  );
});
const Neighborhood = memo(function Neighborhood({ count }: { count: number }) {
  return (
    <>
      {lots.map(([x, y]) => {
        if (
          x % 4 === 3 ||
          y % 4 === 3 ||
          sites.slice(0, count).some(([a, b]) => Math.abs(x - a) <= 1 && Math.abs(y - b) <= 1)
        )
          return null;
        const seed = (x * 67 + y * 43 + x * y * 23) % 113;
        return (
          <g key={x + '-' + y} transform={base(x, y)}>
            {seed % 5 === 1 ? <Park /> : <House seed={seed} />}
          </g>
        );
      })}
    </>
  );
});
export type DistrictState = 'low' | 'high' | 'stable' | 'off';
const colors = { low: '#ff987b', high: '#85cbff', stable: '#84fada', off: '#c5b5e4' };
export const City = memo(
  function City({ signals }: { signals: DistrictState[] }) {
    return (
      <svg className="power-city" viewBox="0 0 900 555" aria-hidden="true">
        <Streets />
        <Neighborhood count={signals.length} />
        {signals.map((signal, i) => {
          const [x, y] = sites[i],
            color = colors[signal];
          return (
            <g key={i} transform={base(x, y)} className="landmark" data-power={signal}>
              <g transform="translate(0 17)">
                <Terrace w={72} h={8} top={color} left="#e69f92" right="#72568b" />
              </g>
              <path d="M-53 -19L0 -46 53 -19 0 8Z" fill="#37336a" />
              <svg x="-55" y="-130" width="110" height="143">
                <Tower i={i} on={signal !== 'off'} />
              </svg>
              <g transform="translate(0 -20)">
                <path
                  d="M-65 -154H65L75 -135 65 -117H9L0 -107 -9 -117H-65L-75 -135Z"
                  stroke={color}
                  strokeWidth="3"
                  fill="#181d41"
                />
                <text y="-127" textAnchor="middle" fontWeight="600" fontSize="26" fill={color}>
                  {labels[i]}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    );
  },
  (prev, next) => prev.signals.join() === next.signals.join(),
);
