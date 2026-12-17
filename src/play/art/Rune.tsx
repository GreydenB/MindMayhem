import { memo } from 'react';
import type { RuneData } from '../rules/runeLaws';
import { shapes, colors, symbols } from '../rules/runeEvidence';

// Each stone is cut from the same five bands of light. Facets are connected
// to the corresponding corners of the smaller table, keeping the silhouettes
// and specular edges clear even in a thumbnail.
const gems = [
  ['#fff5ae', '#ffcc4d', '#f39417', '#c24d17', '#6d2321'],
  ['#caffef', '#4fffc9', '#00bf96', '#047375', '#063c53'],
  ['#ffe2cf', '#ff8190', '#f23361', '#b4174c', '#5a153b'],
  ['#e3faff', '#7bdfff', '#3684f8', '#2746b0', '#222062'],
  ['#ffe3ff', '#e8a4ff', '#ad5bee', '#7433ae', '#401560'],
];
type Point = [number, number];
const cuts: Point[][] = [
  Array.from({ length: 16 }, (_, i) => {
    const angle = (i * Math.PI) / 8;
    return [Math.round(47 * Math.sin(angle)), Math.round(-47 * Math.cos(angle))] as Point;
  }),
  [
    [0, -49],
    [50, 0],
    [0, 49],
    [-50, 0],
  ],
  [
    [0, -48],
    [44, -34],
    [39, 13],
    [25, 33],
    [0, 48],
    [-25, 33],
    [-39, 13],
    [-44, -34],
  ],
  [
    [-33, -42],
    [33, -42],
    [42, -33],
    [42, 33],
    [33, 42],
    [-33, 42],
    [-42, 33],
    [-42, -33],
  ],
];
const models = cuts.map((points) => {
  const outline = points.join(' ');
  const facets = points.map(([x, y], i) => {
    const [u, v] = points[(i + 1) % points.length];
    const center = [(x + u) * 0.42, (y + v) * 0.42];
    return {
      light: (x + u) * 0.38 + (y + v) * 0.62,
      rim: [[x, y], [u, v], center].join(' '),
      split: [[x, y], center, [x * 0.74, y * 0.74]].join(' '),
      end: [center, [u, v], [u * 0.74, v * 0.74]].join(' '),
    };
  });
  return { outline, facets };
});
const carvings = [
  'M0 -21 6 -7 21 -6 10 4 13 19 0 11 -13 19 -10 4 -21 -6 -6 -7Z',
  'M8 -20A21 21 0 1 0 20 9A19 19 0 0 1 8 -20Z',
  'M-1 -21H16L4 -4H16L-9 23L-4 5H-16Z',
  'M-14 14Q-25 -10 15 -21Q25 19 -8 17L9 -10Z',
  'M-2 -22C14 -15 7 -6 13 -9Q27 12 5 20Q11 12 1 4Q1 13 -6 18C-25 10 -15 -4 -10 -10L-8 -3Q-1 -10 -2 -22Z',
];
export function description(rune: RuneData) {
  return (
    colors[rune.color] + ' ' + shapes[rune.shape].toLowerCase() + ' · ' + symbols[rune.symbol].toLowerCase()
  );
}
export const Rune = memo(function Rune({ stone }: { stone: RuneData }) {
  const { outline, facets } = models[stone.shape];
  const [glint, lit, base, shade, edge] = gems[stone.color];
  const glyph = carvings[stone.symbol];
  return (
    <svg
      className="forge-stone"
      viewBox="-54 -53 108 120"
      role="img"
      aria-label={description(stone) + ', ' + stone.number}
    >
      <polygon
        points={outline}
        transform="translate(0 6)"
        fill={edge}
        stroke="#251432"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <polygon points={outline} fill={base} stroke={glint} strokeWidth="2.4" strokeLinejoin="round" />
      {facets.map(({ light, rim, split, end }, i) => (
        <g key={i}>
          <polygon points={rim} fill={light < -31 ? glint : light < 0 ? lit : light > 34 ? edge : shade} />
          <polygon points={split} fill={light < 0 ? base : lit} />
          <polygon points={end} fill={light < 0 ? lit : shade} />
        </g>
      ))}
      <polygon points={outline} transform="scale(.74)" fill={base} stroke={edge} strokeWidth="2" />
      <polygon points={outline} transform="scale(.70)" fill={shade} stroke={lit} strokeWidth="1.5" />
      <path d="M-19 -7L0 -24 20 -5 0 16Z" fill={base} opacity=".58" />
      <g transform="translate(0 -5)" strokeLinejoin="round">
        <path d={glyph} transform="translate(0 2)" fill={edge} stroke={edge} strokeWidth="5" />
        <path d={glyph} fill="#fff9dc" stroke={edge} strokeWidth="2.8" paintOrder="stroke" />
      </g>
      <g transform="translate(0 42)">
        <path
          d="M-20 -12L-12 -20H12L20 -12V12L12 20H-12L-20 12Z"
          fill="#281a39"
          stroke="#ffda89"
          strokeWidth="2.5"
        />
        <text
          textAnchor="middle"
          fill="#fff9e9"
          fontFamily="var(--display)"
          fontSize="33"
          fontWeight="700"
          y="11.5"
        >
          {stone.number}
        </text>
      </g>
    </svg>
  );
});

export function Anvil() {
  return (
    <svg className="forge-anvil" viewBox="0 0 200 55" aria-hidden="true">
      <path fill="#251831" d="M20 23 100 8 180 23 164 34 137 38 151 51H49L63 38 36 34Z" />
      <path fill="#88415b" d="M20 23 100 32V42L36 34Z" />
      <path fill="#573251" d="M100 32 180 23 164 34 100 42Z" />
      <path fill="#eb8052" d="M42 36 100 44 158 36 100 48Z" />
      <path fill="#ffbc68" d="M17 19 48 7H152L183 19V25L100 36 17 25Z" />
      <path fill="#753952" d="M17 19 100 30 183 19V24L100 35 17 24Z" />
      <path fill="#ff854c" d="M17 19 48 7H152L183 19 100 30Z" />
      <path fill="#662e50" d="M30 18 55 10H145L170 18 100 26Z" />
      <ellipse cx="100" cy="17.5" rx="51" ry="6" fill="#ffbd58" stroke="#fff3a3" strokeWidth="2" />
      <path fill="#fffbce" d="M90 35 100 27 110 35 100 44Z" />
    </svg>
  );
}
