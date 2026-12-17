import { Cup } from '../play/TeaCups';
import { Courier } from '../play/MessageMatch';
import { Ghost } from '../play/GhostTrail';
import { Meal } from '../play/OrderUp';
import { Fool } from '../play/Jester';
import { Bot } from '../play/CargoRelay';
import { Joinery } from '../play/WoodenMemory';
import { Scout } from '../play/GalacticSurvey';
import { Flask } from '../play/Alchemist';
import { Rune } from '../play/RuneForge';
import { Gem } from '../play/SnapTwin';
import { Magician } from '../play/Sleight';
import { Racer } from '../play/RaceLine';
import { Tower } from '../play/PowerGrid';
import { Jet } from '../play/FlightControl';
import { Specimen } from '../play/art/Specimen';
import { Artifact } from '../play/art/Artifact';
import { GoldenPavilion } from '../games/speed/KingdomArt';
import { useId, type CSSProperties, type ReactNode } from 'react';

// Each miniature sits at (0, 0) on the upper landing, facing the viewer.
const ink = '#242447';
const ivory = '#fff7da';
const gold = '#ffba61';
const coral = '#fc6d67';
const mint = '#76ead6';
const sky = '#8fcaff';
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
function Label({ text, color }: { text: string; color: string }) {
  return (
    <g>
      <path fill="#655287" d="M-44 -64H44V-16L35 -9H-38L-44 -16Z" />
      <rect x="-44" y="-68" width="88" height="51" rx="12" fill={color} />
      <text textAnchor="middle" stroke="none" fill={ink} fontSize="34" fontWeight="700" y="-31">
        {text}
      </text>
    </g>
  );
}
const symbols: Record<string, ReactNode> = {
  'polar-drift': mount(<Cup />),
  'stray-dispatch': mount(<Courier />),
  'marsh-hop': mount(<Ghost />),
  'plot-line': mount(<Meal />),
  'pirates-journey': mount(<Fool />),
  'pond-watch': mount(<Bot />),
  'sous-chef': mount(<Joinery i={0} />),
  'split-even': mount(<Scout />),
  'wake-memory': mount(<Flask />),
  reasonable: mount(<Rune design="2102" />),
  'snap-twin': mount(<Gem id={5} />),
  'bellhop-tally': mount(<Magician />),
  vanguard: mount(<Racer />),
  'steam-and-pour': mount(<Tower />),
  'split-axis': mount(<Jet />),
  'low-tide': mount(<Specimen />),
  'shadow-trail': mount(<Artifact id={2} />),
  'pack-and-fold': (
    <g transform="scale(1.12)">
      <GoldenPavilion />
    </g>
  ),
  'train-of-thought': (
    <>
      <path fill={gold} d="M0 -29L-24 -2H24Z" />
      <g transform="rotate(11 0 -29)">
        <rect x="-48" y="-36" width="96" height="11" rx="5" fill={ivory} />
        <circle cx="15" cy="-56" r="19" fill={mint} />
        <path d="M-1 -65L16 -75 33 -63 15 -51Z" fill="#c4fff6" />
      </g>
    </>
  ),
  constellations: (
    <>
      <path stroke={ink} strokeWidth="15" d="M-27 -17C-50 -105 56 16 27 -61" fill="none" />
      <path stroke="#ff7969" strokeWidth="10" d="M-27 -17C-50 -105 56 16 27 -61" fill="none" />
      {[-1, 1].map((k) => (
        <g key={k} transform={'translate(' + k * 26 + ' ' + (-40 - k * 23) + ')'}>
          <path d="M-19 -4V8C-19 23 19 23 19 8V-4Z" fill="#c26d58" />
          <ellipse cy="-4" rx="19" ry="14" fill={ivory} />
          <ellipse cy="-8" rx="13" ry="10" fill={k === 1 ? mint : gold} />
        </g>
      ))}
    </>
  ),
  'breaker-box': (
    <>
      <path
        fill="#ea936b"
        d="M-43 -61H43V-2H30V-24A10 11 0 0 0 6 -24V-2H-6V-24A10 11 0 0 0 -30 -24V-2H-43Z"
      />
      <path fill="#77f5ff" d="M-43 -61L-28 -72H46V-59L35 -50H-43Z" />
      <circle cy="-65" r="18" fill="#bf7251" />
      <circle cy="-65" r="12" fill={gold} />
      <path strokeWidth="5" stroke={ink} d="M-8 -65H8M0 -73V-57" />
    </>
  ),
  monolith: (
    <>
      <path fill="#8278b2" d="M-49 -9L-10 -80 6 -56 21 -66 47 -10 0 3Z" />
      <path d="M-10 -80L-16 -9 5 0 6 -56Z" fill="#545a92" />
      <path fill={ivory} d="M-10 -80L-29 -45 -14 -50 1 -41 6 -56Z" />
      <path d="M-10 -78V-97L17 -91 -10 -85" fill={coral} />
    </>
  ),
  janus: <Label text="OAK" color={gold} />,
  crosswire: <Label text="333" color={sky} />,
  windward: (
    <>
      {[
        [0, -73],
        [29, -44],
        [0, -14],
        [-29, -44],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle
            cx={x}
            cy={y}
            r={[15, 19, 12, 17][i]}
            fill={['#74f4b6', '#36ae79', '#388462', '#6dd090'][i]}
          />
          <circle cx={x - 4} cy={y - 5} r="5" fill="#fff8" />
        </g>
      ))}
    </>
  ),
  'roll-call': (
    <>
      {[-1, 1].map((n) => (
        <g key={n} transform={`translate(${n * 20} ${n * 7})`}>
          <path d="M-26 -8Q-20 -44 0 -37Q24 -40 27 -7L0 1Z" fill={n > 0 ? mint : lilac} />
          <path
            d="M-19 -65L-9 -77 12 -76 20 -57 15 -37 0 -30 -16 -40Z"
            fill={n > 0 ? '#fdc398' : '#ba7061'}
          />
          <path d="M-24 -52Q-26 -85 1 -84Q25 -82 20 -51L11 -67 -10 -60 -14 -39Z" fill={n > 0 ? coral : ink} />
        </g>
      ))}
    </>
  ),
  shapesmith: (
    <>
      <path d="M0 -87L44 -43 0 1 -44 -43Z" fill={mint} />
      <path d="M0 -87L22 -65 -22 -21 -44 -43Z" fill={coral} />
      <path d="M-22 -21L0 -43 22 -21 0 1Z" fill={gold} />
      <path d="M-44 -43H44L0 -87V-43Z" fill={ivory} />
      <path d="M0 -43H44L22 -21Z" fill={blue} />
    </>
  ),
  'tricks-recall': (
    <>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <Block
          key={i}
          x={((i % 3) - 1) * 26}
          y={-65 + Math.floor(i / 3) * 26}
          w={13}
          h={10}
          top={[1, 3, 5, 7].includes(i) ? gold : ivory}
          left="#ca92a8"
          right={blue}
        />
      ))}
    </>
  ),
  oddity: (
    <>
      {[
        [0, -74],
        [-31, -42],
        [31, -42],
        [0, -10],
      ].map(([x, y], i) =>
        i === 2 ? (
          <circle key={i} cx={x} cy={y} r="15" fill={coral} />
        ) : (
          <Jewel key={i} x={x} y={y} r={19} color={ivory} />
        ),
      )}
    </>
  ),
};
export function MiniatureIcon({ game }: { game: string }) {
  return <>{symbols[game] ?? <Prism />}</>;
}
const glass = [
  ['#86e5ff', '#344485', '#88ddf2', '#fff9d3', '#4372aa'],
  ['#ffc0a0', '#833e70', '#ffb391', '#fff1b0', '#ac5366'],
  ['#83efcb', '#175472', '#8ee7bc', '#fff5ad', '#178f8c'],
  ['#ffd997', '#b35d5b', '#ffda8f', '#fff1c9', '#bc7069'],
  ['#ceafff', '#564491', '#efacea', '#fff4c4', '#7a62ae'],
  ['#ffa1b0', '#703d83', '#fe999b', '#ffdbb1', '#91477d'],
] as const;
const palette: Record<string, number> = {
  'polar-drift': 0,
  'stray-dispatch': 1,
  'marsh-hop': 2,
  'train-of-thought': 3,
  'plot-line': 4,
  'low-tide': 1,
  'pack-and-fold': 4,
  constellations: 0,
  'sous-chef': 5,
  'split-even': 2,
  'wake-memory': 2,
  'roll-call': 3,
  'breaker-box': 4,
  shapesmith: 1,
  'pirates-journey': 0,
  reasonable: 4,
  'snap-twin': 2,
  'shadow-trail': 5,
  'tricks-recall': 0,
  'bellhop-tally': 3,
  vanguard: 0,
  'pond-watch': 2,
  monolith: 1,
  oddity: 3,
  'steam-and-pour': 1,
  janus: 4,
  crosswire: 2,
  'split-axis': 0,
  windward: 2,
};

const aperture =
  'M90 20L140 68Q155 82 155 103V143Q155 158 143 170L90 218 37 170Q25 158 25 143V103Q25 82 40 68Z';

export function Portal({ game }: { game: string }) {
  const id = useId();
  const tone = palette[game] ?? 0;
  const [rim, skyTop, skyBase, sun, far] = glass[tone];
  const flipped = tone % 2 === 1;
  const turn = flipped ? 'translate(180 0) scale(-1 1)' : undefined;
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
        <linearGradient id={id + 's'} x2="0" y2="1">
          <stop stopColor={skyTop} />
          <stop offset=".58" stopColor={skyBase} />
          <stop offset="1" stopColor={far} />
        </linearGradient>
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
        <path d={aperture} fill={`url(#${id}s)`} />
        <g transform={turn}>
          <circle cx="120" cy="84" r="25" fill={sun} opacity=".88" />
          <path d="M18 146V84L52 119 74 103 109 135 140 93 172 113V156" fill={far} opacity=".54" />
          <path d="M15 149V102L57 132 83 111 133 147 159 120V162" fill={far} />
          <path d="M0 142H200V226H0Z" fill={skyBase} />
          <path d="M12 156L111 190 156 159V222H12Z" fill={far} opacity=".5" />
        </g>
        <g stroke={ink} strokeWidth="1.55" strokeLinejoin="round">
          <g transform={turn}>
            <Block x={42} y={156} w={26} h={53} top={sun} left={skyBase} right={far} />
            <Block x={145} y={139} w={18} h={52} left={skyBase} right={far} />
            <Block x={90} y={146} w={48} h={77} top={ivory} left="#ffd9cb" right={far} />
            <path d="M102 214V178Q102 164 113 159Q124 154 124 167V198Z" fill={skyTop} />
            {Array.from({ length: 7 }, (_, i) => (
              <g key={i} transform={`translate(${79 - 5 * i} ${164 + 5 * i})`}>
                <path d="M-17 -8L-12 -10.5 5 -2.5 0 0V2.5L-17 -5.5Z" fill={ivory} />
                <path d="M-17 -8L0 0" stroke={ink} fill="none" />
              </g>
            ))}
          </g>
          <Block x={90} y={136} w={39} h={8} top={sun} left={skyBase} right={far} />
          <path d="M60 137L90 122 120 137 90 152Z" fill={far} stroke="none" opacity=".38" />
          <g transform="translate(90 138) scale(.92)">{symbols[game] ?? <Prism />}</g>
          <Jewel x={43} y={94} r={4} />
          <Jewel x={137} y={114} r={3.7} />
          <Jewel x={70} y={58} r={2.8} />
        </g>
      </g>
      <path d={aperture} fill="none" stroke={rim} strokeWidth="1.6" />
      <Jewel x={90} y={21} r={7} color={rim} />
      <Jewel x={90} y={21} r={3} color={ink} />
      <Jewel x={90} y={234} r={3} color={rim} />
    </svg>
  );
}
