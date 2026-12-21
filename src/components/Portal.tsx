import { miniatures } from './Miniatures';
import { Pillar, StainedGlass } from './StainedGlass';
import { Vessel } from '../play/art/Studio';
import { Tent } from '../play/art/Atlas';
import { Observatory } from '../play/art/Valley';
import { Diner } from '../play/art/Diner';
import { FieldCamera } from '../play/art/wild/FieldCamera';
import { Cup, SugarCube } from '../play/TeaCups';
import { Ghost } from '../play/GhostTrail';
import { Meal } from '../play/OrderUp';
import { Fool } from '../play/Jester';
import { Joinery } from '../play/WoodenMemory';
import { Magician } from '../play/Sleight';
import { Tower } from '../play/PowerGrid';
import { Specimen } from '../play/art/Specimen';
import { GoldenPavilion } from '../games/speed/KingdomArt';
import { ChessPiece } from '../play/Checkmate';
import { useId, type CSSProperties, type ReactNode } from 'react';

// Each miniature sits at (0, 0) on the pedestal, facing the viewer.
const ink = '#242447';
const ivory = '#fff7da';
const gold = '#ffba61';
const blue = '#506ac1';
const lilac = '#c1aaff';

export function Jewel({
  x = 0,
  y = 0,
  r = 6,
  color = ivory,
}: {
  x?: number;
  y?: number;
  r?: number;
  color?: string;
}) {
  return <path fill={color} d={`M${x} ${y - r}l${r} ${r} -${r} ${r} -${r} -${r}Z`} />;
}

export function Block({
  x = 0,
  y = 0,
  w = 20,
  h = 10,
  top = ivory,
  left = '#efb3a4',
  right = '#8989c7',
}: {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  top?: string;
  left?: string;
  right?: string;
}) {
  const d = w / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill={left} d={`M0 ${d}l-${w} -${d}v${h}l${w} ${d}Z`} />
      <path fill={right} d={`M0 ${d}l${w} -${d}v${h}l-${w} ${d}Z`} />
      <path fill={top} d={`M0 -${d}l${w} ${d} -${w} ${d} -${w} -${d}Z`} />
    </g>
  );
}

function Prism({ color = lilac }: { color?: string }) {
  return (
    <>
      <path d="M0 -83L35 -45 0 -4 -35 -45Z" fill={color} />
      <path d="M0 -83V-4L-35 -45Z" fill="white" opacity=".32" />
      <path d="M-35 -45H35L0 -4Z" fill={ink} opacity=".37" />
      <path d="M0 -83L-35 -45H0Z" fill="white" opacity=".38" />
      <path d="M0 -83V-4M-35 -45H35" fill="none" />
    </>
  );
}

function mount(model: ReactNode) {
  return (
    <svg x="-44" y="-82" width="88" height="86" stroke="none" overflow="visible">
      {model}
    </svg>
  );
}
const symbols: Record<string, ReactNode> = {
  ...miniatures,
  'polar-drift': (
    <>
      {mount(<Cup />)}
      <g transform="translate(-25 6) scale(.42)">{mount(<SugarCube />)}</g>
    </>
  ),
  'marsh-hop': mount(<Ghost />),
  'plot-line': (
    <>
      <g transform="translate(-7 -14) scale(.89)">{mount(<Diner seat={1} />)}</g>
      <g transform="translate(17 6) scale(.62)">{mount(<Meal id={3} />)}</g>
    </>
  ),
  'pirates-journey': mount(<Fool />),
  'sous-chef': mount(<Joinery i={0} />),
  expedition: mount(<Tent/>),
  stormwatch: mount(<Observatory/>),
  wildframe: mount(<FieldCamera />),
  kiln: mount(<Vessel kind={2}/>),
  checkmate: mount(<ChessPiece piece="K" />),
  'bellhop-tally': mount(<Magician />),
  'steam-and-pour': mount(<Tower />),
  'low-tide': mount(<Specimen />),
  'pack-and-fold': (
    <g transform="scale(1.12)">
      <GoldenPavilion />
    </g>
  ),
  'roll-call': (
    <>
      <g transform="translate(-21 -16) scale(.8)">{mount(<Diner seat={0} />)}</g>
      <g transform="translate(18 1) scale(.86)">{mount(<Diner seat={3} />)}</g>
    </>
  ),
  'tricks-recall': (
    <>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <Block
          key={i}
          x={((i % 3) - Math.floor(i / 3)) * 21}
          y={-76 + ((i % 3) + Math.floor(i / 3)) * 14}
          w={20}
          h={12}
          top={[1, 3, 5, 7].includes(i) ? gold : ivory}
          left="#ca92a8"
          right={blue}
        />
      ))}
    </>
  ),
};
export function MiniatureIcon({ game }: { game: string }) {
  return <>{symbols[game] ?? <Prism />}</>;
}
const glass = [
  ['#86e5ff', '#344485'],
  ['#ffc0a0', '#833e70'],
  ['#83efcb', '#175472'],
  ['#ffd997', '#b35d5b'],
  ['#ceafff', '#564491'],
  ['#ffa1b0', '#703d83'],
  ['#d3b2ff', '#1b1839'],
] as const;
const palette: Record<string, number> = {
  'polar-drift': 0,
  'marsh-hop': 6,
  'train-of-thought': 3,
  'plot-line': 1,
  'low-tide': 2,
  'pack-and-fold': 4,
  constellations: 0,
  'sous-chef': 5,
  'roll-call': 3,
  'breaker-box': 4,
  shapesmith: 1,
  'pirates-journey': 0,
  checkmate: 0,
  expedition: 5,
  stormwatch: 2,
  wildframe: 3,
  parallax: 3,
  kiln: 1,
  'tricks-recall': 0,
  'bellhop-tally': 6,
  monolith: 1,
  oddity: 3,
  'steam-and-pour': 1,
  janus: 4,
  crosswire: 2,
  windward: 2,
};

const aperture =
  'M90 20L140 68Q155 82 155 103V143Q155 158 143 170L90 218 37 170Q25 158 25 143V103Q25 82 40 68Z';

export function toneFor(game: string) {
  return palette[game] ?? 0;
}

export function TierBadge({ tier, rim }: { tier: number; rim: string }) {
  // Mastery keeps climbing after the puzzle difficulty reaches ten.
  const value = Number.isSafeInteger(tier) && tier > 0 ? tier : 1;
  const numeral = value >= 4000 ? String(value) : [
    'M'.repeat(Math.floor(value / 1000)),
    ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM'][Math.floor(value / 100) % 10],
    ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC'][Math.floor(value / 10) % 10],
    ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][value % 10],
  ].join('');
  const width = Math.min(102, Math.max(42, 12 + numeral.length * 13));
  return (
    <g className="tier-badge">
      <path
        d={`M${-width / 2} -15h${width}l12 15-12 15h${-width}l-12-15Z`}
        fill="#17223e" stroke={rim} strokeWidth="2.4" strokeLinejoin="round"
      />
      <path d={`M${-width / 2} -11h${width}m0 22h${-width}`} stroke={rim} opacity=".48" />
      <Jewel x={-width / 2 - 3} r={3} color={rim} />
      <Jewel x={width / 2 + 3} r={3} color={rim} />
      <text textAnchor="middle" y="6.5" fill={ivory} fontFamily="Georgia,serif" fontWeight="bold"
        fontSize={Math.min(20, 118 / numeral.length)}>{numeral}</text>
    </g>
  );
}

export function Portal({ game, tier }: { game: string; tier?: number }) {
  const id = useId();
  const tone = toneFor(game);
  const [rim, skyTop] = glass[tone];
  return (
    <svg
      className="portal"
      viewBox="0 0 180 238"
      aria-hidden="true"
      style={{ '--rim': rim } as CSSProperties}
    >
      <defs>
        <clipPath id={id}>
          <path d={aperture} />
        </clipPath>
        <linearGradient id={id + 'r'} x2="0" y2="1">
          <stop stopColor={rim} />
          <stop offset=".51" stopColor={skyTop} />
          <stop offset=".96" stopColor={rim} />
        </linearGradient>
      </defs>
      <g fill="none" stroke={rim} strokeWidth=".9">
        <path
          opacity=".42"
          d="M9 112V94Q9 77 25 61L72 15 78 21 72 27 66 21 90 1 114 21 108 27 102 21 108 15 155 61Q171 77 171 94V112M9 129V148Q9 167 28 184L81 231 90 223 99 231 152 184Q171 167 171 148V129"
        />
        <Jewel x={9} y={120} r={2.8} color={rim} />
        <Jewel x={171} y={120} r={2.8} color={rim} />
        <path
          d={aperture}
          stroke={`url(#${id}r)`}
          strokeWidth="4"
          transform="translate(90 119) scale(1.11 1.08) translate(-90 -119)"
        />
      </g>
      <g clipPath={`url(#${id})`}>
        <StainedGlass game={game} tone={tone} />
        <Pillar tone={tone} />
        <g stroke={ink} strokeWidth="1.35" strokeLinejoin="round">
          <g className="portal-model" transform="translate(90 144) scale(1.03)">
            <MiniatureIcon game={game} />
          </g>
          <Jewel x={37} y={93} r={3} />
          <Jewel x={132} y={75} r={2.8} />
          <Jewel x={70} y={58} r={2.8} />
        </g>
      </g>
      <path d={aperture} fill="none" stroke={rim} strokeWidth="1.6" />
      <Jewel x={90} y={21} r={7} color={rim} />
      <Jewel x={90} y={21} r={3} color={ink} />
      <Jewel x={90} y={234} r={3} color={rim} />
      {tier !== undefined && (
        <g transform="translate(90 209)">
          <TierBadge tier={tier} rim={rim} />
        </g>
      )}
    </svg>
  );
}
