import { memo, useId } from 'react';
import { range } from '../engine';

export function Observatory() {
  return (
    <svg viewBox="-52 -94 104 100">
      <path fill="#a3b6d1" d="M-28 -56H20L33 -6 0 0 -35 -9Z" />
      <path fill="#fff2d0" d="M-28 -56H-5L0 0 -35 -9Z" />
      <path fill="#554876" d="M-40 -59L0 -67 40 -59V-49L0 -43 -40 -50Z" />
      <path fill="#ff7e69" d="M-34 -60L-21 -79 0 -89 21 -79 34 -60 0 -53Z" />
      <path fill="#ffbe72" d="M-34 -60L-21 -79 0 -89 -8 -66 0 -53Z" />
      <path d="M0 -90L7 -73 7 -55" stroke="#51457b" strokeWidth="9" fill="none" />
      <path fill="#395080" d="M-24 -36L-10 -33V-20L-24 -23ZM10 -33L20 -36 21 -24 11 -21Z" />
      <path stroke="#ffe398" strokeWidth="3" d="M-17 -33V-23M15 -32V-24" />
    </svg>
  );
}
function House({ n }: { n: number }) {
  const roof = ['#f57872', '#645cb0', '#ffab67'][n % 3];
  return (
    <g>
      <path d="M-17 -26L4 -20V2L-17 -4Z" fill="#ffe7b1" />
      <path d="M4 -20L18 -24V-4L4 2Z" fill="#ca8994" />
      <path d="M-22 -26L-5 -40 15 -36 4 -18Z" fill={roof} />
      <path d="M4 -18L15 -36 21 -24Z" fill="#813f67" />
      <path d="M-12 -19L-4 -17V-9L-12 -11Z" fill="#675484" />
      <path d="M8 -11L14 -13V-3L8 -1Z" fill="#835070" />
    </g>
  );
}
export const Valley = memo(function Valley({ region, events }: { region: number; events: number[] }) {
  const id = useId();
  const snow = events.includes(4),
    heat = events.includes(5),
    flood = events.includes(3);
  const dark = events.some((e) => e < 4);
  const [hills, trees] = snow
    ? ['#f2f8ff', '#7d9aba']
    : [
        ['#8fdaae', '#228281'],
        ['#f4be70', '#b66b63'],
        ['#93c5ca', '#46668c'],
      ][region % 3];
  return (
    <svg className="scene-art valley" viewBox="0 0 520 160" aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={dark ? '#333668' : heat ? '#ed6174' : '#649eca'} />
          <stop offset=".6" stopColor={dark ? '#a08ab9' : heat ? '#ffbb69' : '#ffdfae'} />
        </linearGradient>
      </defs>
      <rect width="520" height="160" fill={'url(#' + id + ')'} />
      {!dark && (
        <>
          <circle cx="370" cy="39" r={heat ? 38 : 21} fill="#fff5c7" />
          <circle className="sunring" cx="370" cy="39" r="42" stroke="#fffaab" fill="none" strokeWidth="4" />
        </>
      )}
      <path
        d="M0 45L69 16 158 72 228 18 298 77 381 29 450 65 520 10V160H0Z"
        fill={dark ? '#555681' : '#8580ae'}
      />
      <path
        d="M69 16L101 64 158 72ZM228 18L242 59 298 77ZM381 29L392 70 450 65Z"
        fill="#494677"
        opacity=".58"
      />
      <path
        d="M38 29L69 16 104 38 71 28 60 38 52 28ZM193 45L228 18 266 50 225 35 208 45 214 35Z"
        fill="#f6eae8"
      />
      <path d="M0 59L128 101 296 67 365 93 520 54V160H0Z" fill={trees} />
      <path d="M0 88L151 74 338 93 520 74V160H0Z" fill={hills} />
      <path
        d="M0 140L137 84 285 117 520 83M113 160L285 117 403 160"
        fill="none"
        stroke="#ffe1ac"
        strokeWidth="7"
      />
      <path d="M315 85L235 105 346 127 262 167H179L305 128 201 104Z" fill="#4bb4ca" />
      <path d="M195 111L248 97" stroke="#854363" strokeWidth="11" />
      <path d="M195 108L248 94" stroke="#f5b27f" strokeWidth="7" />
      {range(22).map((i) => (
        <path
          key={i}
          transform={'translate(' + ((i * 137) % 520) + ' ' + (((i * 61) % 65) + 76) + ')'}
          d="M0 -26L-9 0 9 0Z"
          fill={trees}
        />
      ))}
      {[
        [113, 96],
        [162, 119],
        [299, 106],
        [381, 108],
        [470, 90],
        [401, 144],
        [69, 137],
        [434, 113],
      ].map(([x, y], i) => (
        <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + (0.6 + i * 0.06) + ')'}>
          <House n={i + region} />
        </g>
      ))}
      <g transform="translate(3 41)">
        <svg width="99" height="104">
          <Observatory />
        </svg>
      </g>
      <path d="M0 136L60 131 168 160H0Z" fill="#404264" />
      {flood && (
        <path className="surge" fill="#4ba5daba" d="M-10 129L125 140 220 116 390 126 534 107V180H-10Z" />
      )}
      {dark && (
        <g className="front">
          <path fill="#494673" d="M-80 0H600V27L456 19 379 36 224 22 172 46 42 29 -80 49Z" />
          <path fill="#302b56" d="M-80 0H600L484 16 340 8 236 17 151 8 26 27Z" />
        </g>
      )}
      {events.includes(1) && (
        <g className="twister">
          <path fill="#4e436acc" d="M233 18L334 21 284 77 265 128 257 81Z" />
          {range(6).map((i) => (
            <ellipse
              key={i}
              cx={280 - i * 2}
              cy={31 + i * 14}
              rx={43 - i * 7}
              ry="6"
              fill="none"
              stroke="#c6bad1"
              opacity=".65"
            />
          ))}
        </g>
      )}
      {events.includes(2) && (
        <path d="M180 14L146 60 166 55 141 99 189 44 166 48Z" fill="#fff5ac" className="lightning" />
      )}
      {(events.includes(0) || snow || flood || events.includes(2)) &&
        range(72).map((i) => (
          <path
            key={i}
            className="precip"
            d={snow || events.includes(0) ? 'M0 0l1 1' : 'M0 0l-3 10'}
            stroke={snow ? '#fff' : '#d9eeff'}
            strokeWidth={snow || events.includes(0) ? 3 : 1.5}
            strokeLinecap="round"
            style={{
              animationDuration: snow ? '3.7s' : '.83s',
              animationDelay: -i * 0.27 + 's',
              translate: ((i * 71) % 547) + 'px 0',
            }}
          />
        ))}
      {heat &&
        range(11).map((i) => (
          <path
            key={i}
            className="heat"
            strokeWidth="3"
            stroke="#fff9b2"
            fill="none"
            style={{ animationDelay: -i * 0.23 + 's' }}
            d={'M' + i * 47 + ' 142q-10 -8 0 -18t0 -20'}
          />
        ))}
    </svg>
  );
});
