import { memo } from 'react';
import { KingdomSky } from '../games/speed/KingdomSky';

type Palette = [string, string, string, string, string, string];
const palettes: Record<string, Palette> = {
  coral: ['#6d3864', '#e8848c', '#ffe998', '#ffbe78', '#ca6870', '#743864'],
  jade: ['#13465c', '#20a695', '#ccffbe', '#7cddbf', '#1b969c', '#1c647d'],
  twilight: ['#201d51', '#4d4092', '#db84b1', '#9372c5', '#574e98', '#272058'],
  lagoon: ['#1b4170', '#4e94d0', '#fff1af', '#64dcdb', '#348dac', '#1d467d'],
  dune: ['#623966', '#c96875', '#ffce7e', '#da8671', '#935779', '#41346f'],
  frost: ['#28466c', '#6ba1ce', '#dcfff6', '#99dcdf', '#737ec5', '#48478e'],
  dawn: ['#514582', '#ad7cb2', '#ffbe97', '#d99399', '#755e99', '#403f76'],
  fjord: ['#224c77', '#77b2cc', '#ffddb5', '#5fbdc5', '#267e9b', '#185174'],
  mint: ['#245374', '#52b6ad', '#fff2b3', '#69cbb5', '#299d90', '#156477'],
  dusk: ['#272756', '#71539c', '#eb919c', '#8d6899', '#524880', '#2e315f'],
  polar: ['#344179', '#6f97cd', '#c6f6ef', '#8ecddf', '#547fbc', '#3b518b'],
  night: ['#17193e', '#363277', '#9861ac', '#534488', '#31336f', '#1b214b'],
  orchard: ['#355776', '#6aadb4', '#ffe2ac', '#9dc497', '#459b85', '#23697a'],
  honey: ['#664676', '#cc7795', '#ffcd8b', '#e8a077', '#ac657b', '#724b75'],
};

const worlds: Record<string, [string, string]> = {
  'wake-memory': ['jade', 'temple'],
  vanguard: ['fjord', 'sky'],
  'train-of-thought': ['dawn', 'temple'],
  'pond-watch': ['lagoon', 'harbor'],
  'marsh-hop': ['twilight', 'moon'],
  'pirates-journey': ['dusk', 'temple'],
  'low-tide': ['mint', 'garden'],
  'polar-drift': ['orchard', 'garden'],
  'plot-line': ['coral', 'town'],
  'split-even': ['night', 'moon'],
  'stray-dispatch': ['orchard', 'town'],
  'sous-chef': ['honey', 'garden'],
  'steam-and-pour': ['night', 'city'],
  'bellhop-tally': ['dusk', 'city'],
  'roll-call': ['dawn', 'temple'],
  'shadow-trail': ['dusk', 'moon'],
  'snap-twin': ['frost', 'temple'],
  'tricks-recall': ['dusk', 'city'],
  'split-axis': ['mint', 'temple'],
  'breaker-box': ['lagoon', 'river'],
  shapesmith: ['coral', 'temple'],
  reasonable: ['dune', 'arcade'],
  checkmate: ['dusk', 'temple'],
  expedition: ['orchard', 'river'],
  parallax: ['orchard', 'town'],
  kiln: ['twilight', 'temple'],
  stormwatch: ['fjord', 'city'],
  wildframe: ['jade', 'garden'],
  monolith: ['polar', 'ice'],
  oddity: ['polar', 'temple'],
  janus: ['honey', 'temple'],
  crosswire: ['twilight', 'city'],
  windward: ['night', 'harbor'],
  constellations: ['mint', 'arcade'],
};

// Tiny solids in a shared oblique projection. The top center anchors each model.
function Block({
  x,
  y,
  w,
  h,
  face = '#ffefd7',
  light = '#edb6aa',
  shade = '#8e789e',
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  face?: string;
  light?: string;
  shade?: string;
}) {
  const d = w / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill={shade} d={`M0 ${d}l${w} -${d}v${h}l-${w} ${d}Z`} />
      <path fill={light} d={`M0 ${d}l-${w} -${d}v${h}l${w} ${d}Z`} />
      <path fill={face} d={`M0 -${d}l${w} ${d} -${w} ${d} -${w} -${d}Z`} />
    </g>
  );
}

function Spire({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Block x={0} y={-8} w={43} h={8} />
      <Block x={0} y={-120} w={34} h={112} />
      <path d="M-25 -21v-35a9 13 0 0 1 18 9v35Z" fill="#9a6481" />
      <path d="M8 -76v-17a4 7 0 0 1 8 -4v17zm13 -6v-17a4 7 0 0 1 8 -4v17z" fill="#554974" />
      <path d="M-26 -83v-14a4 6 0 0 1 8 4v14z" fill="#ffeaba" />
      <Block x={0} y={-125} w={39} h={7} />
      <path d="M-40 -127L0 -189v82Z" fill="var(--tile)" />
      <path d="M40 -127L0 -189v82Z" fill="color-mix(in srgb,var(--tile),#381e60 40%)" />
      <path d="M0 -187v-36" stroke="#ffeed0" strokeWidth="2.5" />
      <path className="pennant" d="M1 -223c15 -10 27 8 48 0l-10 9 8 6c-19 7-27-11-46 0Z" fill="#ff6b65" />
    </g>
  );
}

function Pine({ x, y, s = 1, gold = false }: { x: number; y: number; s?: number; gold?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0l50 9 -11 6Z" fill="#222f66" opacity=".2" />
      <path d="M0 0v-22" stroke="#64516a" strokeWidth="5" />
      <path d="M0 -86L-19 -22L0 -13Z" fill={gold ? '#ffad56' : '#238883'} />
      <path d="M0 -86L19 -22L0 -13Z" fill={gold ? '#e56e54' : '#265673'} />
    </g>
  );
}

function Beacon() {
  return (
    <g transform="translate(74 240)">
      <Block x={0} y={-4} w={50} h={9} />
      <path d="M-36 -5L-24 -143H24L36 -5 0 13Z" fill="#fff8de" />
      <path
        d="M-32 -45L0 -29 32 -45 29 -78 0 -64 -29 -78ZM-27 -103L0 -90 27 -103 24 -133 0 -121 -24 -133Z"
        fill="#fa786b"
      />
      <path d="M0 13V-139H24L36 -5Z" fill="#44336c" opacity=".29" />
      <Block x={0} y={-144} w={33} h={12} />
      <Block x={0} y={-180} w={22} h={36} light="#fff6ae" shade="#ffc570" />
      <path d="M-29 -180L0 -218V-165Z" fill="#f96762" />
      <path d="M29 -180L0 -218V-165Z" fill="#90385f" />
      <circle cy="-159" r="36" fill="#fff994" opacity=".14" />
      <path d="M20 -164L320 -225V-131L20 -151Z" fill="#fffbb8" opacity=".24" />
    </g>
  );
}

function Arcade() {
  // Two open arches, each plane skewed by the same slope as the steps.
  return (
    <g transform="translate(118 256)">
      {[-1, 1].map((k) => (
        <g key={k} transform={`scale(${k} 1) skewY(-26.565)`}>
          <path d="M-5 0V-94H82V-8H66V-44A24 24 0 0 0 18 -44V0Z" fill={k === 1 ? '#9581ac' : '#f4baad'} />
          <path d="M17 0V-44A24 24 0 0 1 66 -44V-32A24 24 0 0 0 26 -31V-4Z" fill="#675886" />
          <path d="M-4 -92H82V-82H-4Z" fill="#ffc797" />
        </g>
      ))}
      <Block x={0} y={-100} w={88} h={9} />
      <Block x={0} y={-111} w={31} h={10} />
      <Block x={0} y={-119} w={23} h={8} />
      <g className="prism">
        <path d="M0 -204L-27 -168 0 -135 27 -168Z" fill="#fff3a9" />
        <path d="M0 -204V-135L27 -168Z" fill="#ffad77" />
        <path d="M-27 -168H27L0 -135Z" fill="#f56166" opacity=".55" />
      </g>
    </g>
  );
}

function Observatory() {
  return (
    <g transform="translate(88 250)">
      <Block x={0} y={-80} w={54} h={70} />
      <path fill="#76577e" d="M-38 -30V-57a12 16 0 0 1 24 12V-18Z" />
      <path fill="#ffe19c" d="M12 -30V-44a6 8 0 0 1 12 -6v14ZM32 -40V-54a6 8 0 0 1 12 -6v14Z" />
      <Block x={0} y={-85} w={61} h={9} />
      <path d="M-54 -83Q-52 -143 0 -150Q52 -143 54 -83L0 -58Z" fill="#8b9ad8" />
      <path d="M-34 -68Q-35 -123 0 -150Q-22 -121 -16 -65Z" fill="#c2c2f4" />
      <path d="M0 -150Q52 -143 54 -83L0 -58Z" fill="#6659a7" />
      <path d="M0 -188V-148" stroke="#ffcc85" strokeWidth="4" />
      <circle cy="-190" r="7" fill="#fff2a5" />
    </g>
  );
}

// Columns share the same 2:1 projection as the stair landings.
function LanternHall({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Block x={0} y={-9} w={54} h={9} />
      <Block x={0} y={-15} w={46} h={6} />
      <path d="M0 -161V-40" stroke="#9e75a0" strokeWidth="11" />
      <path d="M-40 -135V-17M40 -135V-17" stroke="#ffcab3" strokeWidth="10" />
      <path d="M-36 -64V-123L0 -106V-48Q-13 -96 -36 -89" fill="#ffe4bf" />
      <path d="M36 -64V-123L0 -106V-48Q13 -96 36 -89" fill="#ae85b8" />
      <circle cy="-51" r="32" fill="#ffe896" opacity=".22" />
      <g className="prism">
        <path d="M0 -71L15 -50 0 -29 -15 -50Z" fill="#fffed7" />
        <path d="M0 -71L15 -50 0 -29Z" fill="#ffc267" />
      </g>
      <path d="M0 -106V4" stroke="#ffddbd" strokeWidth="9" />
      <Block x={0} y={-132} w={50} h={9} />
      <path d="M0 -207Q-10 -168 -36 -155L-51 -132 0 -106 51 -132 36 -155Q10 -168 0 -207" fill="var(--tile)" />
      <path d="M0 -207Q-10 -168 -36 -155L-51 -132 -22 -140Z" fill="#fff4cf" opacity=".6" />
      <path d="M0 -207Q10 -168 36 -155L51 -132 0 -106Z" fill="#33265e" opacity=".32" />
      <path d="M0 -207L-22 -140 0 -106 23 -139Z" fill="#fff4cf" opacity=".23" />
      <path d="M-51 -132L-22 -140 0 -106 23 -139 51 -132" fill="none" stroke="#ffeba5" strokeWidth="3" />
      <path d="M0 -222L6 -212 0 -202 -6 -212Z" fill="#ffed9f" />
    </g>
  );
}

function Canopy({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 1l62 -6 16 12 -28 8Z" fill="#584476" opacity=".28" />
      <path d="M0 0L-5 -31 -21 -54 -6 -41 3 -72 2 -34 20 -49 4 -25 6 0Z" fill="#782f55" />
      <path d="M-12 -46L-40 -55 -49 -80 -32 -105 -4 -113 19 -101 34 -71 20 -51Z" fill="#ffab40" />
      <path d="M-49 -80L-32 -105 -4 -113 19 -101 -12 -94Z" fill="#ffe279" />
      <path d="M-49 -80L-12 -94 -24 -61Z" fill="#ffc14a" />
      <path d="M-12 -46L-40 -55 -24 -61 -12 -94 34 -71 20 -51Z" fill="#fb7948" />
      <path d="M-12 -46L-24 -61 34 -71 20 -51Z" fill="#d44953" />
      <path d="M17 -41L10 -55 22 -75 39 -76 52 -62 49 -46 34 -36Z" fill="#ffbd49" />
      <path d="M17 -41L31 -56 52 -62 49 -46 34 -36Z" fill="#ed6445" />
    </g>
  );
}

function Viaduct({ garden }: { garden: boolean }) {
  return (
    <g>
      <Block x={52} y={316} w={144} h={101} />
      <Block x={252} y={384} w={64} h={35} />
      <g transform="translate(79 198) skewY(26.565)">
        <path d="M0 125V0H206V170H175V88A56 56 0 0 0 63 88V133Z" fill="#967ab4" />
        <path d="M62 128V88A56 56 0 0 1 175 88V115A50 50 0 0 0 77 93V121Z" fill="#5f578e" />
        <path d="M0 0H206V14H0Z" fill="#ffb595" />
      </g>
      <path d="M79 198l35 -18 206 103 -35 18Z" fill="#ffefce" />
      <path d="M285 301l35 -18v174l-35 14Z" fill="#675785" />
      <path d="M109 201l10 -5 193 96 -10 5Z" fill="#8ce3d4" />
      <path d="M302 297l10 -5v173l-10 5Z" fill="#80e2e5" />
      <path d="M290 476l22 -11 30 9 -23 11Z" fill="#fff" opacity=".68" />
      <Block x={66} y={175} w={89} h={121} />
      <LanternHall x={66} y={174} scale={0.74} />
      {garden ? (
        <Canopy x={91} y={345} s={1.06} />
      ) : (
        <>
          <Pine x={41} y={334} s={1.3} />
          <Pine x={83} y={351} gold />
        </>
      )}
      <Block x={251} y={370} w={44} h={14} />
      <Canopy x={254} y={372} s={0.72} />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`translate(${288 + 8 * i} ${382 + 10 * i})`}>
          <path d="M-19 0L5 -12 14 -8 -10 4Z" fill="#ffe3c0" />
          <path d="M-10 4L14 -8V0L-10 12Z" fill="#8370aa" />
          <path d="M-19 0L-10 4V12L-19 8Z" fill="#efada4" />
        </g>
      ))}
    </g>
  );
}

function Bank({ right, kind }: { right: boolean; kind: string }) {
  const wild = ['river', 'garden', 'ice'].includes(kind);
  const bridge =
    (right && ['river', 'temple', 'harbor', 'garden'].includes(kind)) || (!right && kind === 'town');
  const beacon = kind === 'harbor' && !right;
  const dome = kind === 'moon' || (right && kind === 'city');
  const arches = kind === 'temple' || kind === 'arcade' || (right && kind === 'town');
  const stone = kind === 'ice';
  const terrace = wild
    ? { face: stone ? '#e6fbff' : '#a9d899', light: stone ? '#9fcbe3' : '#459592', shade: '#316484' }
    : {};
  return (
    <svg aria-hidden="true" className={`bank ${right ? 'east' : 'west'}`} viewBox="0 0 380 540">
      <g transform={right ? 'translate(380 0) scale(-1 1)' : undefined}>
        <path d="M-20 410l270 -30 130 65 -250 62L0 480Z" fill="#162355" opacity=".15" />
        {bridge ? (
          <Viaduct garden={kind === 'garden' || kind === 'town'} />
        ) : (
          <>
            <Block x={72} y={336} w={160} h={58} {...terrace} />
            <Block x={218} y={369} w={72} h={40} {...terrace} />
            <Block x={67} y={232} w={102} h={89} {...terrace} />
            {wild ? (
              <>
                {stone ? (
                  <Block x={52} y={170} w={62} h={55} {...terrace} />
                ) : (
                  <>
                    {kind === 'garden' ? <Canopy x={40} y={218} s={1.3} /> : <Pine x={37} y={224} s={1.58} />}
                    <Pine x={95} y={248} s={1.18} />
                    <Pine x={67} y={262} s={0.8} gold={kind === 'garden'} />
                    <Pine x={164} y={340} s={1.28} />
                    <Pine x={205} y={366} s={0.86} gold />
                    <Pine x={246} y={378} s={0.52} />
                  </>
                )}
                <Block x={32} y={337} w={49} h={32} {...terrace} />
              </>
            ) : (
              <>
                {beacon ? (
                  <Beacon />
                ) : arches && !right ? (
                  <Arcade />
                ) : kind === 'town' || (kind === 'moon' && !right) ? (
                  <LanternHall x={81} y={224} />
                ) : dome || arches ? (
                  <Observatory />
                ) : (
                  <Spire x={88} y={229} scale={right ? 0.74 : 0.96} />
                )}

                {Array.from({ length: 10 }, (_, i) => (
                  <Block key={i} x={134 + 9 * i} y={260 + 11 * i} w={17} h={13} />
                ))}
                <Pine x={38} y={338} s={1.05} gold />
                <Pine x={78} y={361} s={0.76} />
                <Pine x={114} y={355} s={0.52} gold />
                <Block x={242} y={349} w={16} h={24} />
                <Block x={242} y={330} w={13} h={19} light="#fff2ad" shade="#ffb170" />
                <Block x={242} y={326} w={16} h={5} face="#ff9d79" light="#da635d" shade="#914266" />
              </>
            )}
          </>
        )}
        <Block x={right ? 299 : 149} y={467} w={28} h={13} {...terrace} />
        <Block x={right ? 242 : 199} y={490} w={12} h={7} {...terrace} />
      </g>
    </svg>
  );
}

function Mountains({ snow }: { snow: boolean }) {
  return (
    <svg className="horizon" viewBox="0 0 1440 400" preserveAspectRatio="none" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(0 ${i * 62})`}>
          <path
            d={`M0 400V${45 + i * 30}L150 145 281 ${60 + i * 26} 523 296 650 219 792 304 996 149 1067 198 1262 ${23 + i * 29} 1440 130V400Z`}
            fill="var(--ridge)"
            opacity={0.2 + i * 0.12}
          />
          <path
            d="M0 20l347 380H0zm1440 138l-82 -40 -277 282h359Z"
            fill="var(--deep)"
            opacity={0.14 + i * 0.09}
          />
          {snow && i === 0 && (
            <path
              fill="#ecffff"
              opacity=".78"
              d="M1192 86l70 -63 77 46 -55 -8 -22 20 -13 -15ZM219 100l62 -40 64 62 -55 -30 -18 14 -18 -14Z"
            />
          )}
        </g>
      ))}
    </svg>
  );
}

export const Landscape = memo(function Landscape({ game }: { game: string }) {
  if (game === 'pack-and-fold') return <KingdomSky />;
  const [theme, kind] = worlds[game] ?? ['dusk', 'city'];
  const [top, mid, glow, surface, ridge, deep] = palettes[theme];
  const sky = kind === 'sky';
  const tile = ['moon', 'temple', 'city'].includes(kind)
    ? '#9293fa'
    : kind === 'town'
      ? '#ff7652'
      : '#36c9c5';
  return (
    <div
      className={`landscape land-${kind}`}
      aria-hidden="true"
      style={
        {
          '--tile': tile,
          '--zenith': top,
          '--mist': mid,
          '--glow': glow,
          '--water': surface,
          '--ridge': ridge,
          '--deep': deep,
        } as React.CSSProperties
      }
    >
      <div className="sun-disc" />
      <div className="daybreak" />
      <Mountains snow={sky || kind === 'ice'} />
      {!sky && (
        <div className="lake">
          {Array.from({ length: 42 }, (_, i) => (
            <i
              key={i}
              style={{
                left: ((i * 37) % 97) + '%',
                top: ((i * 61 + ((i * i) % 19) * 7) % 98) + '%',
                width: 8 + ((i * 7) % 40),
                animationDelay: -i * 0.53 + 's',
              }}
            />
          ))}
        </div>
      )}
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          className="sky-wisp"
          key={i}
          style={{
            left: [4, 18, 72, 84, 63][i] + '%',
            top: [35, 23, 39, 15, 32][i] + '%',
            animationDelay: -i * 6 + 's',
          }}
        />
      ))}
      {!sky && ['temple', 'town', 'moon', 'river'].includes(kind) && (
        <svg className="far-spires" viewBox="0 0 440 200">
          <Spire x={111} y={170} scale={0.65} />
          <Spire x={48} y={200} scale={0.42} />
          <path fill="#ffe4c4" d="M0 155L105 127 169 152 262 170 319 200H0Z" />
          <path fill="#695291" d="M0 171L109 142 169 152 135 174 213 200H0Z" />
        </svg>
      )}
      {!sky && (
        <>
          <Bank kind={kind} right={false} />
          <Bank kind={kind} right />
        </>
      )}
      <div className="motes">
        {Array.from({ length: 30 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 47) % 100) + '%',
              top: ((i * 19) % 100) + '%',
              animationDelay: -i * 0.82 + 's',
            }}
          />
        ))}
      </div>
    </div>
  );
});
