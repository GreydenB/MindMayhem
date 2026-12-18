import { memo, useId } from 'react';
import { range } from '../engine';

const light = [
  ['#48a8bc', '#fcf9b9', '#51b8a6', '#248a83', '#185969', '#133953'],
  ['#f5907c', '#ffe789', '#e69e57', '#bb6753', '#8a5157', '#63354a'],
  ['#968cc6', '#ffdb9b', '#87a582', '#457875', '#315671', '#202e54'],
  ['#918cc9', '#ffe6be', '#96d8cf', '#558fb0', '#457294', '#31395f'],
  ['#6781c9', '#ffe8f5', '#f4ffff', '#9ccee0', '#8091c1', '#494b8d'],
];
function Eye({ x, y }: { x: number; y: number }) {
  return (
    <g className="animal-eye">
      <circle cx={x} cy={y} r="2.3" fill="#201c3d" />
      <circle cx={x - 0.7} cy={y - 0.7} r=".8" fill="white" />
    </g>
  );
}
// Local origin at the animal's feet. Separate pieces let the ear, wing
// and tail pivot independently of the body.
export const Wildlife = memo(function Wildlife({ kind }: { kind: number }) {
  if (kind === 0)
    return (
      <g>
        <path d="M-106 1L19 -7 86 0 36 4 -74 12Z" fill="#682e4a" />
        <path d="M-59 -8L-32 -20 6 -13 10 -6 -38 0Z" fill="#142747" />
        <path d="M-18 -5V-20M-5 -5V-18" stroke="#ffa653" strokeWidth="4" />
        <path d="M-35 -17L-21 -50 -13 -73 5 -81 23 -70 18 -26 3 -11Z" fill="#27315b" />
        <path d="M4 -69L20 -66 23 -39 8 -22 -5 -37Z" fill="#fff8c2" />
        <path d="M15 -66L38 -75 67 -66 75 -49 65 -40 60 -47 16 -49Z" fill="#ffac46" />
        <path d="M15 -66L39 -75 63 -67 37 -62Z" fill="#ffe775" />
        <path d="M16 -54L70 -56 66 -43Z" fill="#f0614d" />
        <path d="M62 -68L75 -49 65 -40 60 -47 65 -56Z" fill="#32294a" />
        <path d="M-7 -66L5 -72 14 -61 8 -53 -7 -54Z" fill="#79e2c3" />
        <Eye x={3} y={-63} />
        <g className="animal-wing">
          <path d="M-44 -19L-15 -50 -2 -46 -7 -25Z" fill="#325077" />
          <path d="M-44 -19L-18 -33 -2 -46 -7 -25Z" fill="#202744" />
        </g>
      </g>
    );
  if (kind === 1)
    return (
      <g>
        <path d="M-26 -42L-23 0H-18L-14 -39M8 -45L16 0H21L20 -48" fill="#a55847" />
        <path d="M-36 -55L-27 -63 8 -60 18 -93 31 -90 22 -45 -2 -33 -32 -39Z" fill="#ffc769" />
        <path d="M-36 -55L-25 -43 9 -47 31 -90 22 -43 -3 -33 -32 -39Z" fill="#e78d49" />
        <path d="M-35 -47L-34 -24 -37 0H-31L-23 -43M3 -45L2 0H9L15 -51" fill="#ffcd72" />
        <path
          d="M12 -70L20 -65 16 -57 9 -61ZM22 -85L29 -81 24 -74 18 -79ZM-28 -59L-16 -61 -12 -49 -24 -45ZM-9 -55L-3 -59 6 -52 0 -42 -10 -47Z"
          fill="#b96441"
        />
        <path d="M24 -91L21 -104M32 -92L35 -104M-36 -51L-42 -32" stroke="#82404a" strokeWidth="4" />
        <path d="M16 -86L5 -98 22 -95 34 -98 52 -83 45 -77 22 -82Z" fill="#ffda8b" />
        <path d="M41 -87L52 -83 45 -77 35 -80Z" fill="#b96349" />
        <Eye x={31} y={-90} />
      </g>
    );
  if (kind === 2)
    return (
      <g>
        <g className="animal-wing">
          <path fill="#df5840" d="M-7 -9L-38 -5 -68 -24 -80 -57 -48 -43Z" />
          <path fill="#ff9545" d="M-7 -9L-68 -24 -80 -57 -48 -43Z" />
          <path fill="#fff1cf" d="M-55 -28L-68 -24 -80 -57 -48 -43Z" />
        </g>
        <path d="M-34 -17L-17 -49 17 -49 32 -23 26 -3 -29 -4Z" fill="#f4763f" />
        <path d="M-33 -16L-4 -35 8 -6 -28 -4Z" fill="#c54047" />
        <path d="M-5 -42L22 -40 16 -4 -5 -10Z" fill="#ffdfaa" />
        <path d="M-10 -24L0 0H6L4 -24M15 -18L20 0H27L26 -27" fill="#543142" />
        <path d="M-17 -82L6 -70 24 -70 43 -84 38 -46 14 -29 -11 -45Z" fill="#ff9a49" />
        <path d="M-10 -71L2 -63 -9 -57ZM38 -74L28 -64 36 -59Z" fill="#943954" />
        <path d="M14 -69L38 -46 14 -29Z" fill="#e95a42" />
        <path d="M-11 -45L3 -48 14 -37 27 -49 38 -46 14 -29Z" fill="#fff4cf" />
        <path d="M8 -39H20L14 -33Z" fill="#312643" />
        <Eye x={2} y={-52} />
        <Eye x={26} y={-52} />
      </g>
    );
  if (kind === 3)
    return (
      <g>
        <path d="M-4 -48L-6 0M0 -48L24 -17 -12 -24" fill="none" stroke="#d85976" strokeWidth="3" />
        <path d="M5 -52L27 -65 11 -80 22 -93 38 -88" strokeWidth="10" stroke="#ffadb0" fill="none" />
        <path d="M-41 -67L-9 -70 20 -60 7 -42 -22 -43Z" fill="#ff8597" />
        <path className="animal-wing" d="M-51 -56L-17 -70 7 -63 -7 -51Z" fill="#ffbec0" />
        <path d="M-42 -62L-25 -45 -38 -47Z" fill="#593052" />
        <path d="M18 -93L31 -102 43 -90 32 -81 17 -86Z" fill="#ffd1bd" />
        <path d="M38 -93L52 -81 45 -70 42 -80 33 -83Z" fill="#402945" />
        <Eye x={31} y={-92} />
      </g>
    );
  return (
    <g>
      <path d="M-44 -27L-50 -11 -36 -6 -28 -18Z" fill="#fff6ec" />
      <path d="M-40 -15L-27 -42 5 -43 28 -28 18 -5 -26 -3Z" fill="#fffdf4" />
      <path d="M-40 -15L-14 -28 -6 -13 18 -5 -26 -3Z" fill="#c2c7ed" />
      <path d="M-18 -10L1 -6 6 0H-19M11 -16L30 -5 31 0H14Z" fill="#fff6ec" />
      <path
        className="animal-wing"
        fill="#fdfcff"
        d="M11 -51L-9 -89 -4 -100 16 -82 21 -57 35 -94 41 -82 30 -47Z"
      />
      <path fill="#f7adbb" d="M12 -63L-2 -92 13 -77ZM26 -54L35 -83 34 -65Z" />
      <path d="M1 -43L10 -62 30 -56 41 -36 17 -28Z" fill="#fff8ee" />
      <path d="M1 -43L25 -39 41 -36 17 -28Z" fill="#c3c9ee" />
      <path d="M34 -40H43L39 -35Z" fill="#da7795" />
      <Eye x={25} y={-48} />
    </g>
  );
});

export const LandscapeShot = memo(function LandscapeShot({
  place,
  index,
  quality,
}: {
  place: number;
  index: number;
  quality: number;
}) {
  const id = useId(),
    p = light[place];
  const x = 225 + (((index * 73 + place * 29) % 121) - 60) * (1.25 - quality / 120);
  const scale = 0.87 + quality / 210;
  return (
    <svg viewBox="0 0 460 202" className="scene-art still" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={p[0]} />
          <stop offset=".65" stopColor={p[1]} />
        </linearGradient>
      </defs>
      <rect width="460" height="202" fill={'url(#' + id + ')'} />
      <circle cx={index % 2 ? 119 : 338} cy="60" r="31" fill="#fff8ca" />
      <path d="M0 97L82 38 126 84 179 65 252 102 381 31 460 89V202H0Z" fill={p[3]} opacity=".53" />
      <path d="M82 38L54 80 126 84ZM381 31L365 84 437 74Z" fill={p[1]} opacity=".53" />
      <path d="M0 68L128 118 221 103 308 128 460 80V202H0Z" fill={p[3]} />
      <path d="M0 111L136 137 268 119 460 127V202H0Z" fill={p[2]} />
      {range(13).map((i) => (
        <g
          key={i}
          transform={
            'translate(' + ((i * 87) % 460) + ' ' + (104 + i * 3) + ') scale(' + (0.3 + (i % 4) * 0.19) + ')'
          }
        >
          <path d="M-5 0L-2 -69H4L5 0Z" fill={p[5]} />
          {place === 1 || place === 0 ? (
            <>
              <path d="M-51 -59L-25 -78 11 -83 49 -66 42 -54 -23 -48Z" fill={p[4]} />
              <path d="M-51 -59L-25 -78 11 -83 49 -66 -6 -62Z" fill={p[2]} />
            </>
          ) : place === 3 ? (
            <path d="M0 0L-24 -36 -4 -18 4 -63 12 -17 21 -52 15 -6Z" fill={p[4]} />
          ) : (
            <>
              <path d="M0 -107L-28 -23H28Z" fill={p[4]} />
              <path d="M0 -107L-28 -23 0 -31Z" fill={place === 4 ? p[2] : p[3]} />
            </>
          )}
        </g>
      ))}
      <path d="M0 160L116 138 371 146 460 126V202H0Z" fill={p[2]} />
      <path d="M0 160L114 139 300 144 418 192 203 157Z" fill={p[1]} opacity=".32" />
      <ellipse cx={x} cy="169" rx="63" ry="7" fill={p[5]} opacity=".32" />
      <g
        style={place === 4 ? { filter: 'drop-shadow(0 1px 2px #444680cc)' } : undefined}
        transform={'translate(' + x + ' 168) scale(' + (index % 3 === 1 ? -scale : scale) + ' ' + scale + ')'}
      >
        <Wildlife kind={place} />
      </g>
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(460 0) scale(-1 1)' : undefined}>
          <path fill={p[5]} d="M0 22L27 88 18 139 54 111 38 163 118 139 56 190 158 170 125 202H0Z" />
          <path className="frond" fill={p[4]} d="M0 122L78 166 18 158 98 202H0Z" />
          {place === 0 && <path fill={p[5]} d="M0 0H157L66 23 108 44 37 29 48 88 0 51Z" />}
        </g>
      ))}
      {range(14).map((i) => (
        <circle
          key={i}
          className="drifter"
          cx={(i * 83) % 460}
          cy={(i * 41) % 194}
          r={1 + (i % 2)}
          fill={place === 4 ? 'white' : p[1]}
          style={{ animationDelay: -i * 0.37 + 's' }}
        />
      ))}
    </svg>
  );
});
