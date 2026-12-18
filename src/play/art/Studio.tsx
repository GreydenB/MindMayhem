import { memo, useId } from 'react';
import { range } from '../engine';

// Each profile is the outline of the clay from lip to foot, in wheel coordinates.
const forms: [number, number, number, string][] = [
  [44, 27, 58, 'M-44 27Q-42 66 -14 76L-16 81Q0 87 16 81L14 76Q42 66 44 27Z'],
  [20, 11, 58, 'M-20 11L-32 9L-21 20Q-9 30 -26 44Q-40 61 -18 85Q0 92 18 85Q39 59 24 43Q9 27 20 11Z'],
  [19, 9, 55, 'M-19 9C-8 22 -11 29 -26 39Q-41 51 -18 85Q0 91 18 85Q41 51 26 39C11 29 8 22 19 9Z'],
  [14, 12, 52, 'M-14 12L-13 17C-63 32 -37 79 -16 84Q0 90 16 84C37 79 63 32 13 17L14 12Z'],
  [11, 9, 62, 'M-11 9L-8 29C-7 41 -39 48 -22 84Q0 91 22 84C39 48 7 41 8 29L11 9Z'],
  [23, 15, 49, 'M-23 15L-18 24Q-44 33 -25 61L-14 77L-19 85Q0 90 19 85L14 77L25 61Q44 33 18 24L23 15Z'],
  [10, 15, 60, 'M-10 15C1 39 -35 45 -32 64Q-31 85 -13 86H13Q31 85 32 64C35 45 -1 39 10 15Z'],
  [32, 26, 53, 'M-32 26L-28 62Q-27 71 -16 76V80Q0 85 16 80V76Q27 71 28 62L32 26Z'],
  [
    10,
    8,
    62,
    'M-10 8Q-6 15 -14 20Q-25 29 -14 39C-53 58 -27 88 -14 86H14C27 88 53 58 14 39Q25 29 14 20Q6 15 10 8Z',
  ],
  [35, 17, 39, 'M-35 17Q-34 50 -8 58L-5 74L-25 81V85Q0 90 25 85V81L5 74L8 58Q34 50 35 17Z'],
  [13, 10, 54, 'M-13 10L-9 24Q-44 33 -31 70L-18 86H18L31 70Q44 33 9 24L13 10Z'],
  [33, 20, 54, 'M-33 20L-29 28Q-44 34 -33 77L-25 85Q0 90 25 85L33 77Q44 34 29 28L33 20Z'],
];
// Pearl, glaze, pigment in the recesses, slip, painted motif.
const pigments = [
  ['#dafff7', '#32c4b3', '#104256', '#163762', '#fff4b4'],
  ['#fff9ef', '#ffd4a6', '#a2524b', '#a93a41', '#ffe7a6'],
  ['#fcfffe', '#f4edd2', '#917a90', '#284599', '#fff1bf'],
  ['#ffede6', '#f87270', '#761f4e', '#fff0cb', '#ac3357'],
  ['#ffefcd', '#ffa328', '#93284b', '#9d3054', '#ffe17e'],
  ['#c9efff', '#346abc', '#161749', '#eff7f8', '#3878b5'],
  ['#f7ffd7', '#95bf54', '#23575c', '#fbeca9', '#3b7765'],
  ['#ffefe2', '#ef858f', '#88234f', '#412e6b', '#ffdb91'],
  ['#fceaff', '#ac72d8', '#372762', '#fff2b7', '#733e76'],
  ['#ffeab9', '#e36632', '#632048', '#2b304e', '#ffbd59'],
  ['#abfff3', '#189a94', '#162956', '#fff1d5', '#217e89'],
  ['#fffcc9', '#eecc89', '#98565a', '#425c94', '#fff8d3'],
];

export const Vessel = memo(function Vessel({ kind }: { kind: number }) {
  const id = useId();
  const ref = (name: string) => 'url(#' + id + name + ')';
  const [lip, y, band, profile] = forms[kind];
  const [shimmer, hue, deep, slip, paint] = pigments[kind];
  const handle = kind === 1 ? 'M16 22C55 0 47 54 25 57' : 'M28 34C53 20 51 58 25 62';
  return (
    <svg className="vessel" viewBox="-51 0 102 97" aria-hidden="true">
      <defs>
        <linearGradient id={id + 'body'}>
          <stop stopColor={deep} />
          <stop offset=".12" stopColor={hue} />
          <stop offset=".3" stopColor={shimmer} />
          <stop offset=".54" stopColor={hue} />
          <stop offset=".93" stopColor={deep} />
          <stop offset="1" stopColor={hue} />
        </linearGradient>
        <linearGradient id={id + 'gold'}>
          <stop stopColor="#be6039" />
          <stop offset=".26" stopColor="#fff9ca" />
          <stop offset=".43" stopColor="#ffcb57" />
          <stop offset=".77" stopColor="#ba6431" />
          <stop offset="1" stopColor="#ffe58b" />
        </linearGradient>
        <linearGradient id={id + 'lip'} x2=".2" y2="1">
          <stop stopColor={deep} />
          <stop offset=".67" stopColor={hue} />
          <stop offset="1" stopColor={shimmer} />
        </linearGradient>
        <radialGradient id={id + 'shine'} cx=".32" cy=".26" r=".76">
          <stop stopColor="#fffbe9" stopOpacity=".65" />
          <stop offset=".4" stopColor="#fff9f1" stopOpacity="0" />
          <stop offset=".88" stopColor="#281134" stopOpacity=".42" />
          <stop offset="1" stopColor="#fff1ac" stopOpacity=".14" />
        </radialGradient>
        <clipPath id={id + 'cut'}>
          <path d={profile} />
        </clipPath>
        <pattern id={id + 'flecks'} width="17" height="15" patternUnits="userSpaceOnUse">
          <path fill="#2e0e28" opacity=".35" d="M1 2h.8v.9H1zM9 8h1v1H9zM4 13h.7v.7H4z" />
          <path fill="#fff5c9" d="M3 6h.8v.8H3zM14 4h.7v1H14zM13 11h1v1H13z" />
        </pattern>
      </defs>
      <ellipse cy="87" rx="32" ry="5" fill="#240d2980" />
      {(kind === 1 || kind === 7) && (
        <g fill="none">
          <path d={handle} stroke={deep} strokeWidth="7" />
          <path d={handle} stroke={ref('body')} strokeWidth="5" />
          <path d={handle} stroke="#ffe298" strokeWidth="1.2" />
        </g>
      )}
      <path fill={ref('body')} d={profile} />
      <g clipPath={ref('cut')}>
        <path d={'M-48 ' + (band - 18) + 'q48 12 96 0v21q-48 15 -96 0Z'} fill={slip} />
        <g stroke={ref('gold')} strokeWidth="1.7" fill="none">
          {[-20, -17, 4, 7].map((t) => (
            <path key={t} d={'M-48 ' + (band + t) + 'q48 13 96 0'} />
          ))}
          <path d="M-38 76Q0 88 38 76" />
        </g>
        {range(7).map((i) => {
          const k = i - 3;
          return (
            <g
              key={i}
              fill={paint}
              transform={
                'translate(' +
                Math.sin(k * 0.43) * 34 +
                ' ' +
                (band - 0.8 - k * k * 0.58) +
                ') scale(' +
                Math.cos(k * 0.43) +
                ' 1)'
              }
            >
              {kind % 4 === 0 ? (
                <path d="M-8 4Q0 -13 8 4Q0 -5 -8 4M-8 7Q0 -6 8 7Q0 1 -8 7M0 -9L2 -7 0 -5 -2 -7Z" />
              ) : kind % 4 === 1 ? (
                <path d="M0 9L-6 -3 -1 0 0 -9 2 0 7 -4Z" />
              ) : kind % 4 === 2 ? (
                <>
                  {[0, 60, 120, 180, 240, 300].map((a) => (
                    <path key={a} transform={'rotate(' + a + ')'} d="M0 -1Q-5 -5 0 -8Q5 -5 0 -1" />
                  ))}
                </>
              ) : (
                <path d="M-7 0L0 -9 7 0 0 9ZM-3 0L0 5 3 0 0 -5Z" fillRule="evenodd" />
              )}
              <circle r="1.8" fill="#ffb447" />
            </g>
          );
        })}
        <path d={profile} fill={ref('flecks')} opacity=".62" />
        <path d={profile} fill={ref('shine')} />
        <path
          d={
            'M-12 ' +
            (y + 1) +
            'Q-7 ' +
            (band - 13) +
            ' -22 ' +
            (band - 7) +
            'L-18 ' +
            (band + 8) +
            'Q-13 ' +
            (band - 13) +
            ' -6 ' +
            (y + 1) +
            'Z'
          }
          fill="#fff"
          opacity=".38"
        />
        <ellipse
          cx="-17"
          cy={band - 12}
          rx="2.7"
          ry="4.5"
          transform={'rotate(32 -17 ' + (band - 12) + ')'}
          fill="#fffbe3"
          opacity=".8"
        />
      </g>
      <ellipse cy={y} rx={lip + 0.6} ry={lip * 0.2 + 1.3} fill={deep} />
      <ellipse cy={y - 1} rx={lip} ry={lip * 0.2 + 1} fill={ref('gold')} />
      <ellipse cy={y - 1.2} rx={lip - 2.5} ry={lip * 0.16} fill={ref('lip')} />
      <path
        fill="none"
        stroke="#fffbe3"
        strokeLinecap="round"
        strokeWidth="1.1"
        d={
          'M' +
          -lip * 0.93 +
          ' ' +
          y +
          'q' +
          lip * 0.25 +
          ' ' +
          lip * 0.15 +
          ' ' +
          lip * 0.7 +
          ' ' +
          lip * 0.17
        }
      />
      {kind === 5 && (
        <>
          <path d="M-23 14L-13 7H13L23 14Q0 22 -23 14" fill={ref('body')} />
          <ellipse cy="6" rx="6" ry="4" fill={ref('gold')} />
        </>
      )}
    </svg>
  );
});

// Warm brick vault and an oak wheel. The piece on display is the last job or
// the current order under inspection.
export function Workshop({ kind }: { kind: number }) {
  return (
    <div className="wheel">
      <svg viewBox="0 0 240 153" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path fill="#723748" d="M0 0H240V153H0Z" />
        <path
          stroke="#5b2e42"
          strokeWidth="3"
          d="M0 18H240M0 40H240M0 62H240M0 84H240M32 0V18M210 0V18M16 18V40M222 18V40M43 40V62M230 40V62"
        />
        <path fill="#41203c" stroke="#ce6750" strokeWidth="13" d="M25 119V67A95 69 0 0 1 215 67V119Z" />
        <path fill="#a4413a" d="M29 115V82L51 93 55 64 80 89 90 44 128 75 168 52 179 82 192 69 211 81V115Z" />
        <g className="kiln-flames">
          <path fill="#ff9046" d="M36 118L47 80 66 95 95 66 107 95 133 27 161 84 181 69 200 116Z" />
          <path fill="#ffe192" d="M41 118L71 91 85 103 146 68 166 107 187 90 202 117Z" />
        </g>
        <path fill="#bc6445" d="M0 111H240V153H0Z" />
        <path d="M0 130H240M0 146H240M35 111L0 142M202 111L240 151" stroke="#934938" strokeWidth="2" />
        <ellipse cx="120" cy="133" rx="88" ry="16" fill="#742f37" />
        <ellipse cx="120" cy="127" rx="87" ry="15" fill="#f6ba71" />
        <ellipse cx="120" cy="127" rx="76" ry="12" fill="#d68751" stroke="#ffdc97" />
      </svg>
      <Vessel key={kind} kind={kind} />
    </div>
  );
}
