import { memo } from 'react';
import { brass, carve } from './carve';
import { range } from '../engine';

const { sweep, face, line } = carve(0, 0.24, 46);
const paints = [
  ['#d2fff7', '#81fce4', '#2ec7c0', '#1a8099', '#28436c'],
  ['#fff2cd', '#ffc29a', '#ff766c', '#cb335a', '#791f52'],
  ['#ffedff', '#e1bbff', '#aa8afa', '#6e52c8', '#46337c'],
  ['#fffbd3', '#ffde87', '#ffa945', '#e56342', '#9f3857'],
  ['#d7faff', '#81dafa', '#457de1', '#3847aa', '#302765'],
  ['#f3fff0', '#a7f8b2', '#46c88f', '#188476', '#274863'],
] as const;

type Profile = [height: number, radius: number][];
// Each profile has a short cylindrical setting at its widest point.
// The enamel and metalwork follow the same facets as the clay.
const profiles: Profile[] = [
  [
    [35, 40],
    [41, 41],
    [53, 39],
    [59, 39],
    [73, 29],
    [82, 17],
  ],
  [
    [12, 18],
    [24, 14],
    [34, 17],
    [46, 27],
    [52, 27],
    [67, 25],
    [82, 16],
  ],
  [
    [10, 20],
    [24, 12],
    [30, 13],
    [44, 33],
    [50, 33],
    [68, 27],
    [82, 15],
  ],
  [
    [18, 20],
    [25, 19],
    [32, 32],
    [46, 40],
    [52, 40],
    [70, 33],
    [82, 19],
  ],
  [
    [8, 14],
    [17, 10],
    [38, 12],
    [54, 28],
    [60, 28],
    [72, 25],
    [82, 16],
  ],
  [
    [20, 23],
    [25, 22],
    [32, 34],
    [41, 33],
    [47, 33],
    [68, 24],
    [82, 15],
  ],
  [
    [16, 14],
    [24, 11],
    [38, 14],
    [52, 30],
    [58, 30],
    [72, 23],
    [82, 13],
  ],
  [
    [30, 32],
    [36, 32],
    [49, 30],
    [55, 30],
    [72, 19],
    [78, 15],
    [82, 14],
  ],
  [
    [9, 11],
    [18, 15],
    [28, 18],
    [39, 13],
    [52, 30],
    [58, 30],
    [71, 25],
    [82, 14],
  ],
  [
    [14, 35],
    [22, 34],
    [33, 32],
    [39, 32],
    [48, 25],
    [58, 7],
    [74, 7],
    [82, 19],
  ],
  [
    [9, 13],
    [23, 11],
    [29, 13],
    [41, 31],
    [50, 35],
    [56, 35],
    [73, 26],
    [82, 15],
  ],
  [
    [25, 32],
    [34, 28],
    [42, 36],
    [48, 36],
    [70, 33],
    [82, 24],
  ],
];
type Point = [number, number, number];
const ring = ([y, r]: number[]): Point => [y, r, r];
export const Vessel = memo(function Vessel({ kind }: { kind: number }) {
  const profile = profiles[kind],
    glaze = paints[kind % paints.length];
  const [lip, mouth] = profile[0];
  const band = profile.findIndex(([y, r], i) => profile[i + 1]?.[1] === r && profile[i + 1][0] === y + 6);
  const [level, radius] = profile[band];
  const centre = level + 3;
  const foot = profile.at(-1)![1];
  const inset = paints[(kind + (kind >= 6 ? 3 : 2)) % paints.length];
  const capped = kind === 5;
  const handle = kind === 1 || kind === 7;
  const onRim = (angle: number, y: number, r = radius): Point => [
    r * Math.sin(angle),
    y,
    r * Math.cos(angle),
  ];
  const side = Math.PI / 6;
  return (
    <svg className="vessel" viewBox="-51 -3 102 101" aria-hidden="true">
      <ellipse cy="88" rx={foot + 9} ry="6" fill="#250e434d" />
      <g transform={handle ? 'translate(-5 0)' : undefined}>
        {handle && (
          <g fill="none" strokeLinejoin="bevel">
            <path stroke={glaze[4]} strokeWidth="9" d="M10 34L33 25 46 33 43 51 17 64" />
            <path stroke={glaze[2]} strokeWidth="6" d="M10 31L33 23 46 31 43 49 17 62" />
            <path stroke={brass[1]} strokeWidth="2" d="M10 31L33 23 46 31 43 49 17 62" />
            <path fill={brass[2]} d="M41 34L51 37 49 44 40 42Z" />
          </g>
        )}
        {kind === 5 &&
          [-1, 1].map((side) => (
            <g key={side} transform={`scale(${side} 1)`}>
              <path fill="none" stroke={brass[3]} strokeWidth="6" d="M21 33L34 24 42 31 38 46 27 52" />
              <path fill="none" stroke={brass[1]} strokeWidth="3" d="M21 31L34 22 42 29 38 44 27 50" />
            </g>
          ))}
        {sweep(
          [
            [78, foot - 2],
            [84, foot + 4],
            [88, foot + 4],
          ].map(ring),
          brass,
          12,
        )}
        {sweep(profile.map(ring), glaze, 12)}
        {kind === 1 && (
          <g>
            <path d="M-33 7L-12 11 -9 29 -19 26Z" fill={glaze[3]} />
            <path d="M-33 7L-9 14 -19 26Z" fill={glaze[1]} />
            <path d="M-34 5L-12 8 -10 15 -33 10Z" fill={brass[1]} />
          </g>
        )}
        {kind !== 9 &&
          range(6).map((i) => {
            const a = (i - 2.5) * side;
            // Gold chains and hanging enamel petals wrap the lower facets.
            const drape = (offset: number, f: number): Point => {
              const [bottom, r] = profile[band + 2];
              return onRim(a + offset, level + 6 + (bottom - level - 6) * f, radius + (r - radius) * f);
            };
            const short = kind % 2 === 0;
            return (
              <g key={i}>
                {line(
                  brass[1],
                  0.65,
                  drape(-0.25, 0.05),
                  drape(-0.12, 0.26),
                  drape(0, 0.32),
                  drape(0.12, 0.26),
                  drape(0.25, 0.05),
                )}
                {face(
                  brass[0],
                  drape(0, 0.26),
                  drape(0.076, 0.46),
                  drape(0, short ? 0.73 : 0.94),
                  drape(-0.076, 0.46),
                )}
                {face(brass[2], drape(0, 0.26), drape(0.076, 0.46), drape(0, short ? 0.73 : 0.94))}
              </g>
            );
          })}
        {range(7).map((i) => {
          const a = (i - 3) * side,
            left = a - side / 2,
            right = a + side / 2;
          const point = (t: number, y: number) => onRim(t, centre + y, radius + 0.25);
          const w = i === 3 ? 6.7 : 3.9,
            h = i === 3 ? 10 : 6;
          const gem = (x: number, y: number): Point => onRim(a + x / radius, centre + y, radius + 0.6);
          return (
            <g key={i}>
              {face(
                brass[i < 3 ? 1 : i === 3 ? 2 : 3],
                point(left, -3),
                point(right, -3),
                point(right, 3),
                point(left, 3),
              )}
              {line(brass[0], 0.9, point(left, -2.8), point(right, -2.8))}
              {line(brass[4], 0.9, point(left, 1.4), point(right, 1.4))}
              {face(brass[1], gem(0, -h - 1), gem(w + 1, 0), gem(0, h + 1), gem(-w - 1, 0))}
              {face(inset[3], gem(0, -h + 1), gem(w - 1, 0), gem(0, h - 1), gem(-w + 1, 0))}
              {face(inset[1], gem(0, -h + 1), gem(w - 1, 0), gem(-w + 1, 0))}
              {face(inset[0], gem(0, -h + 1), gem(0, 0), gem(-w + 1, 0))}
              {face(inset[2], gem(0, 0), gem(0, h - 1), gem(-w + 1, 0))}
              {i < 6 && line(brass[0], 1.4, point(right, -1), point(right, 1))}
            </g>
          );
        })}
        {sweep(
          [
            [lip - 2, mouth + 2],
            [lip + 2, mouth + 2],
            [lip + 4, mouth - 0.4],
          ].map(ring),
          brass,
          12,
        )}
        {capped ? (
          <>
            {sweep(
              [
                [lip - 9, mouth * 0.41],
                [lip - 4, mouth],
                [lip - 2, mouth],
              ].map(ring),
              glaze,
              12,
            )}
            {sweep(
              [
                [lip - 18, 1],
                [lip - 13, 6],
                [lip - 8, 3],
              ].map(ring),
              brass,
              7,
            )}
          </>
        ) : (
          <>
            <ellipse cy={lip - 2 + (46 - lip) * 0.029} rx={mouth - 2} ry={mouth * 0.2} fill={glaze[4]} />
            <ellipse
              cy={lip - 2 + (46 - lip) * 0.029 + mouth * 0.08}
              rx={mouth * 0.71}
              ry={mouth * 0.1}
              fill={glaze[3]}
            />
          </>
        )}
        {[1, 2, 4, 6, 8, 10].includes(kind) &&
          sweep(
            [
              [profile[1][0] - 1, profile[1][1] + 0.8],
              [profile[1][0] + 1, profile[1][1] + 0.9],
            ].map(ring),
            brass,
            12,
          )}
        {kind === 9 &&
          sweep(
            [
              [62, 7],
              [66, 12],
              [70, 7],
            ].map(ring),
            brass,
            10,
          )}
        <path
          fill="#fffdeb"
          d="M0 -6L1 -1 5 0 1 1 0 6 -1 1 -5 0 -1 -1Z"
          transform={`translate(${-mouth * 0.62} ${lip + 3 + mouth * 0.14})`}
        />
        <path
          fill={glaze[0]}
          d="M0 -5L2 0 0 5 -2 0Z"
          transform={`translate(${-radius * 0.55} ${level - 3 + radius * 0.18})`}
        />
      </g>
    </svg>
  );
});

function Spark({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${size})`}
      fill="#fff7b9"
      d="M0 -9L2 -2 7 0 2 2 0 9 -2 2 -7 0 -2 -2Z"
    />
  );
}

const Hearth = memo(function Hearth() {
  return (
    <svg
      className="kiln-hearth"
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <rect width="400" height="300" fill="#482948" />
      {range(17).map((i) => (
        <path key={i} d={`M${i * 25} 0v263`} stroke={i % 2 ? '#713c51' : '#68364d'} strokeWidth="23" />
      ))}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${200 + s * 151} 0)`}>
          <path
            d="M-31 204V55Q-29 34 0 16Q29 34 31 55V204Z"
            fill="#322965"
            stroke="#ffb861"
            strokeWidth="4"
          />
          <path d="M-29 121L6 71L30 88V204H-29Z" fill="#6655ab" />
          <path d="M-29 109L6 147L30 113V204H-29Z" fill="#33295e" />
          <path d="M-39 201H39V214H-39Z" fill="#f2925c" />
          <path d="M-37 209H37V218H-37Z" fill="#964654" />
          <path d="M-27 96H28M-27 161H28M1 97V200" stroke="#f1a855" strokeWidth="4" />
          {s === -1 && <path fill="#ffde8a" d="M-6 38A18 18 0 1 0 15 66A18 18 0 0 1 -6 38Z" />}
          <Spark x={16} y={55} />
          <Spark x={-12} y={84} size={0.54} />
          <Spark x={-19} y={71} size={0.4} />
        </g>
      ))}
      <path
        d="M72 255V98L109 27 157 0H243L291 27 328 98V255Z"
        fill="#803750"
        stroke="#4b2540"
        strokeWidth="10"
      />
      {range(8).map((i) => (
        <g key={i} transform={'translate(0 ' + i * 33 + ')'}>
          <path
            d={i === 0 ? 'M143 15H257' : i === 1 ? 'M115 15H285' : i === 2 ? 'M99 15H301' : 'M76 15H324'}
            stroke={i % 2 ? '#b4504d' : '#a24853'}
            strokeWidth="29"
          />
          <path d={i % 2 ? 'M156 0V34M249 0V34' : 'M201 0V34'} stroke="#71334c" strokeWidth="4" />
        </g>
      ))}
      <path
        d="M98 251V133Q98 51 200 17Q302 51 302 133V251"
        stroke="#ffba65"
        fill="#421c3d"
        strokeWidth="15"
      />
      <path d="M98 251V133Q98 51 200 17Q302 51 302 133V251" stroke="#fff5a1" fill="none" strokeWidth="2" />
      <path d="M83 133H115V145H83ZM285 133H317V145H285Z" fill="#ffd37e" />
      <path d="M87 138L99 129 111 138 99 151ZM289 138L301 129 313 138 301 151Z" fill="#88efdd" />
      <g className="kiln-flames">
        <path d="M108 256L113 165 143 194 160 164 199 208 239 174 258 210 285 150 294 256Z" fill="#ff672d" />
        <path d="M103 256L132 197 169 230 185 189 217 221 269 193 291 256Z" fill="#ffdc62" />
      </g>
      <path d="M0 244H400V300H0Z" fill="#bf6356" />
      <path
        d="M0 251H400M0 280H400M48 244L16 300M334 244L382 300"
        fill="none"
        stroke="#8b4552"
        strokeWidth="4"
      />
      <path d="M61 260L95 238H305L339 260V274L293 293H107L61 274Z" fill="#592b48" />
      <path d="M61 260L95 238H305L339 260 296 280H104Z" fill="#e3955c" />
      <ellipse cx="200" cy="258" rx="117" ry="18" fill="#793849" stroke="#ffcc73" strokeWidth="3" />
      <ellipse cx="200" cy="258" rx="102" ry="14" fill="#5b2944" stroke="#fda563" strokeWidth="1.6" />
    </svg>
  );
});

export const Workshop = memo(function Workshop({
  kind,
  firing,
  finished,
}: {
  kind: number;
  firing: boolean;
  finished: boolean;
}) {
  return (
    <div className="kiln-studio" data-firing={firing} data-finished={finished}>
      <Hearth />
      <Vessel kind={kind} />
      <svg className="kiln-sparks" viewBox="0 0 400 300" aria-hidden="true">
        {range(12).map((i) => (
          <g key={i} style={{ animationDelay: (i % 5) * 0.15 + 's' }}>
            <Spark
              x={200 + (i % 2 ? 1 : -1) * (90 + ((i * 27) % 54))}
              y={42 + ((i * 47) % 193)}
              size={0.45 + (i % 4) * 0.19}
            />
          </g>
        ))}
      </svg>
    </div>
  );
});
