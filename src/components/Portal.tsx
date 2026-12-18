import { Vessel } from '../play/art/Studio';
import { Tent } from '../play/art/Atlas';
import { Observatory } from '../play/art/Valley';
import { Diner } from '../play/art/Diner';
import { FieldCamera } from '../play/art/wild/FieldCamera';
import { Cup, SugarCube } from '../play/TeaCups';
import { Courier } from '../play/MessageMatch';
import { Ghost } from '../play/GhostTrail';
import { Meal } from '../play/OrderUp';
import { Fool } from '../play/Jester';
import { Bot } from '../play/CargoRelay';
import { Joinery } from '../play/WoodenMemory';
import { Scout } from '../play/GalacticSurvey';
import { Flask } from '../play/Alchemist';
import { Rune } from '../play/art/Rune';
import { Gem } from '../play/SnapTwin';
import { Magician } from '../play/Sleight';
import { Racer } from '../play/RaceLine';
import { Tower } from '../play/PowerGrid';
import { Jet } from '../play/FlightControl';
import { Specimen } from '../play/art/Specimen';
import { Artifact } from '../play/art/Artifact';
import { GoldenPavilion } from '../games/speed/KingdomArt';
import { ChessPiece } from '../play/Checkmate';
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
function Inscription({ letter, color }: { letter: string; color: string }) {
  return (
    <g>
      <path d="M-19 0V-38A19 19 0 0 1 19 -38V0L12 7H-13Z" fill="#675084" />
      <path d="M-19 0V-38A18 18 0 0 1 17 -38V0Z" fill={color} />
      <path d="M-17 -36L-10 -49 3 -53 14 -45 -17 -14Z" stroke="none" fill="#fff6" />
      <text y="-12" fill={ink} textAnchor="middle" fontSize="30" fontWeight="700" stroke="none">
        {letter}
      </text>
      <Jewel x={-1} y={-54} r={5} color="#ffeeb6" />
    </g>
  );
}

function Lens({ x, y, color, r = 1 }: { x: number; y: number; color: string; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r})`}>
      <path d="M-18 0L-13 -13 0 -18 13 -13 18 0 13 13 0 18 -13 13Z" fill={color} />
      <path d="M-18 0L-13 -13 0 -18 13 -13 -6 -5Z" fill="#fffc" stroke="none" />
      <path d="M-18 0L-6 -5 13 -13 7 3 -6 10Z" fill="#fff5" stroke="none" />
      <path d="M-13 13L-6 10 7 3 18 0 13 13 0 18Z" fill="#24135c5c" stroke="none" />
    </g>
  );
}
const symbols: Record<string, ReactNode> = {
  'polar-drift': (
    <>
      {mount(<Cup />)}
      <g transform="translate(-25 6) scale(.42)">{mount(<SugarCube />)}</g>
    </>
  ),
  'stray-dispatch': mount(<Courier />),
  'marsh-hop': mount(<Ghost />),
  'plot-line': (
    <>
      <g transform="translate(-7 -14) scale(.89)">{mount(<Diner seat={1} />)}</g>
      <g transform="translate(17 6) scale(.62)">{mount(<Meal id={3} />)}</g>
    </>
  ),
  'pirates-journey': mount(<Fool />),
  'pond-watch': mount(<Bot />),
  'sous-chef': mount(<Joinery i={0} />),
  'split-even': mount(<Scout />),
  'wake-memory': mount(<Flask />),
  reasonable: mount(<Rune stone={{ shape: 2, color: 1, symbol: 0, number: 3 }} />),
  expedition: mount(<Tent/>),
  stormwatch: mount(<Observatory/>),
  wildframe: mount(<FieldCamera />),
  parallax: mount(
    <svg viewBox="-50 -3 100 102">
      <path fill="#763a42" d="M-22 86L-13 34H15L23 86 9 92H-10Z" />
      <path fill="#ffdc9c" d="M-21 79L-12 31H14L21 79 10 85H-10Z" />
      <path fill={ivory} d="M-10 85L-6 32H7L10 85Z" />
      <path fill="#cc7e5e" d="M10 85L7 32H14L21 79Z" />
      <path fill="#bd3541" d="M-21 32L-16 22 0 10 17 22 22 32 8 37H-8Z" />
      <path fill={coral} d="M-21 32L-16 22 0 10 -8 37Z" />
      <path fill="#542949" d="M-6 92V79A6 6 0 0 1 6 79V92M-15 67V59L-10 58V68M11 68V58L16 57V66Z" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(0 46) rotate(${i * 90 + 32})`}>
          <path fill="#723843" d="M-2 0V-44H13L9 -12H2V0Z"/>
          <path fill="#fff5be" d="M2 -42H10L9 -31H2ZM2 -29H9L7 -15H2Z"/>
        </g>
      ))}
      <circle cy="46" r="8" fill="#56334a" />
      <Jewel y={46} color={gold} />
    </svg>
  ),
  kiln: mount(<Vessel kind={2}/>),
  checkmate: mount(<ChessPiece piece="K" />),
  'snap-twin': mount(<Gem id={5} />),
  'bellhop-tally': mount(<Magician />),
  vanguard: <g transform="rotate(-35 0 -40) scale(1.13) translate(0 5)">{mount(<Racer />)}</g>,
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
      <path fill="#b4526d" d="M0 -29V-2H24Z" />
      <path d="M-7 -2V-9A7 7 0 0 1 7 -9V-2Z" fill={ink} />
      <g transform="rotate(11 0 -29)">
        <rect x="-48" y="-36" width="96" height="11" rx="5" fill={ivory} />
        <Lens x={15} y={-56} color={mint} r={1.07} />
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
          <path d="M-19 -4L-10 -19H10L19 -4 10 10H-10Z" fill={ivory} />
          <path d="M-15 -8L-8 -21H8L15 -8 8 5H-8Z" fill={k === 1 ? mint : gold} />
          <path stroke="none" d="M-15 -8L-8 -21H8L-8 1Z" fill="#fff6" />
          <path stroke={ink} strokeWidth="2.5" d={k === 1 ? 'M-6 -8H6' : 'M-6 -8H6M0 -14V-2'} />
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
      <path fill="#af5675" d="M-30 -48H-21L-28 -35 -39 -27ZM-11 -48L5 -48 2 -39 -3 -34Z" />
      <path fill="#ffde93" d="M-43 -48H43V-42H-43ZM-43 -11H-30V-6H-43ZM-6 -11H6V-6H-6ZM30 -11H43V-6H30Z" />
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
  janus: (
    <>
      <g transform="translate(12 -16) scale(1.22)">
        <Inscription letter="Z" color={lilac} />
      </g>
      <g transform="translate(-14 -2) scale(1.12)">
        <Inscription letter="A" color={gold} />
      </g>
      <path d="M-41 -5H10V2H-41Z" fill={ivory} />
    </>
  ),
  crosswire: (
    <>
      <g transform="translate(-28 -22) scale(.86)">
        <Inscription letter="3" color={sky} />
      </g>
      <g transform="translate(29 -22) scale(.86)">
        <Inscription letter="3" color={sky} />
      </g>
      <g transform="translate(0 -3)">
        <Inscription letter="3" color={mint} />
      </g>
    </>
  ),
  windward: (
    <>
      <path d="M0 -73L29 -44 0 -14 -29 -44Z" fill="none" stroke={gold} strokeWidth="7" />
      <Lens x={0} y={-73} color="#59dd94" r={0.84} />
      <Lens x={29} y={-44} color="#18a788" r={1.05} />
      <Lens x={0} y={-14} color="#268e74" r={0.72} />
      <Lens x={-29} y={-44} color="#85dc89" r={0.91} />
    </>
  ),
  'roll-call': (
    <>
      <g transform="translate(-21 -16) scale(.8)">{mount(<Diner seat={0} />)}</g>
      <g transform="translate(18 1) scale(.86)">{mount(<Diner seat={3} />)}</g>
    </>
  ),
  shapesmith: (
    <>
      <path d="M-44 -43V-33L0 11 44 -33V-43L0 1Z" fill={blue} />
      <path d="M-44 -43V-33L0 11V1Z" fill="#dc675f" />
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
  oddity: (
    <>
      {[
        [0, -74],
        [-31, -42],
        [31, -42],
        [0, -10],
      ].map(([x, y], i) =>
        i === 2 ? (
          <Lens key={i} x={x} y={y} color={coral} />
        ) : (
          <g key={i} transform={`translate(${x} ${y + 19}) scale(.48)`}>
            <Prism color={ivory} />
          </g>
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
  ['#d3b2ff', '#1b1839', '#7b6bcc', '#ffefbd', '#402e73'],
] as const;
const palette: Record<string, number> = {
  'polar-drift': 0,
  'stray-dispatch': 1,
  'marsh-hop': 6,
  'train-of-thought': 3,
  'plot-line': 1,
  'low-tide': 2,
  'pack-and-fold': 4,
  constellations: 0,
  'sous-chef': 5,
  'split-even': 6,
  'wake-memory': 2,
  'roll-call': 3,
  'breaker-box': 4,
  shapesmith: 1,
  'pirates-journey': 0,
  reasonable: 4,
  checkmate: 0,
  expedition: 5,
  stormwatch: 2,
  wildframe: 3,
  parallax: 3,
  kiln: 1,
  'snap-twin': 2,
  'shadow-trail': 6,
  'tricks-recall': 0,
  'bellhop-tally': 6,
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

// The horizon and landing are mirrored together. The figurine, numbers
// and lettering keep their original orientation on either side.
function Landing({ tone, flipped }: { tone: number; flipped: boolean }) {
  const [, night, light, sun, shadow] = glass[tone];
  const suspended = tone === 2 || tone === 4 || tone === 6;
  const water = tone === 0 || tone === 5;
  return (
    <g
      transform={flipped ? 'translate(180 0) scale(-1 1)' : undefined}
      stroke={ink}
      strokeLinejoin="round"
      strokeWidth=".95"
    >
      <Block x={35} y={144} w={22} h={67} top={sun} left={light} right={shadow} />
      <Block x={147} y={127} w={17} h={86} left={light} right={shadow} />
      <path fill={ivory} d="M139 126V111L147 102 155 110V126L147 130Z" />
      <path fill={shadow} d="M147 102V130L155 126V110Z" />
      <path fill={light} d="M137 112L147 94 157 112 147 117Z" />
      {suspended ? (
        <>
          <Block x={90} y={204} w={45} h={21} left={light} right={shadow} />
          <path d="M45 145V194L58 200V184Q68 168 79 194V211L90 217V165Z" fill="#ffc6af" />
          <path d="M135 145V194L122 200V184Q113 168 101 194V211L90 217V165Z" fill={shadow} />
          <path d="M90 181L97 188 90 195 83 188Z" fill={sun} />
          <Block x={90} y={144} w={49} h={7} top={ivory} left="#ffbb9b" right={shadow} />
        </>
      ) : (
        <>
          <Block x={90} y={144} w={49} h={76} top={ivory} left="#ffdbbf" right={light} />
          <path d="M90 169L139 144V211L90 226Z" opacity=".27" fill={shadow} />
          <path d="M102 214V178Q102 164 113 159Q124 154 124 167V198Z" fill={night} />
          <path d="M107 206V176Q107 163 119 159Q105 160 102 177V205Z" fill={shadow} stroke="none" />
          {water && <path d="M102 181L124 170V216H102Z" fill="#7cffff" stroke="none" opacity=".77" />}
        </>
      )}
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i} transform={`translate(${84 - 5 * i} ${166 + 5 * i})`} strokeWidth=".65">
          <path d="M-19 -9L-14 -11.5 5 -2.5 0 0Z" fill={ivory} />
          <path d="M-19 -9L0 0V3L-19 -6Z" fill={light} />
          <path d="M0 0L5 -2.5V1L0 3.5Z" fill={shadow} />
        </g>
      ))}
      <Block x={90} y={136} w={39} h={8} top={sun} left={light} right={shadow} />
      <path d="M60 137L90 122 120 137 90 152Z" fill={shadow} stroke="none" opacity=".38" />
    </g>
  );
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

export function Portal({ game, tier }: { game: string; tier: number }) {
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
          {tone === 6 ? (
            <path d="M138 92A29 29 0 0 1 103 50Q82 84 138 92Z" fill={sun} />
          ) : (
            <circle cx="120" cy="84" r="25" fill={sun} opacity=".88" />
          )}
          <path d="M18 146V84L52 119 74 103 109 135 140 93 172 113V156" fill={far} opacity=".54" />
          <path d="M15 149V102L57 132 83 111 133 147 159 120V162" fill={far} />
          <path d="M0 142H200V226H0Z" fill={skyBase} />
          <path d="M12 156L111 190 156 159V222H12Z" fill={far} opacity=".5" />
        </g>
        <Landing tone={tone} flipped={flipped} />
        <g stroke={ink} strokeWidth="1.35" strokeLinejoin="round">
          <g className="portal-model" transform="translate(90 138) scale(1.03)">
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
      <g transform="translate(90 209)">
        <TierBadge tier={tier} rim={rim} />
      </g>
    </svg>
  );
}
