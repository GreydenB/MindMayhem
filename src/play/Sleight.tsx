import { memo, useRef, type CSSProperties } from 'react';
import type { GameProps } from '../types/game';
import { Arena, Choices, usePlay } from './Arena';
import { range } from './engine';
import { rules, transferMs } from './rules/Sleight';
import { Magician } from './art/Magician';
import { carve, brass, lilac } from './art/carve';
import './Sleight.css';
export { Magician };
const colors = ['ruby', 'blue', 'gold', 'mint', 'pink'];
const tones = [
  ['#ffedc6', '#ff8b76', '#fa3449', '#b51c48', '#691c53'],
  ['#e1fdff', '#75daff', '#3585ff', '#294bc4', '#2b1f80'],
  ['#fffdda', '#fff374', '#ffbd2c', '#df7532', '#964134'],
  ['#f2ffdb', '#aaffd4', '#35eda4', '#19a287', '#1e647e'],
  ['#fff5fe', '#ffbafa', '#fa78de', '#ba46c0', '#752e9a'],
] as const;

const Cup = memo(function Cup() {
  const { sweep, face } = carve(0, 0.14, 80);
  return (
    <svg viewBox="-84 -4 168 165">
      <ellipse cy="139" rx="79" ry="17" fill="#120f35" opacity=".6" />
      {sweep(
        [
          [27, 48, 48],
          [125, 72, 72],
        ],
        lilac,
        12,
      )}
      {sweep(
        [
          [20, 45, 45],
          [24, 51, 51],
          [33, 50, 50],
        ],
        brass,
        12,
      )}
      {sweep(
        [
          [17, 38, 38],
          [21, 43, 43],
        ],
        lilac,
        12,
      )}
      {sweep(
        [
          [117, 71, 71],
          [123, 75, 75],
          [132, 75, 75],
          [138, 70, 70],
        ],
        brass,
        12,
      )}
      {sweep(
        [
          [109, 69, 69],
          [112, 70, 70],
        ],
        brass,
        12,
      )}
      {face('#30235d', [0, 39, 55], [23, 70, 55], [0, 100, 66], [-23, 70, 55])}
      {face('#ffdb8d', [0, 45, 56], [17, 70, 59], [0, 94, 68], [-17, 70, 59])}
      {face('#fff4bb', [0, 45, 56], [0, 77, 64], [-17, 70, 59])}
    </svg>
  );
});

const Stage = memo(function Stage() {
  return (
    <svg viewBox="0 0 600 480" className="illusion-set" aria-hidden="true">
      <path
        d="M97 365V164Q97 67 300 -24Q503 67 503 164V365Z"
        fill="#272453"
        stroke="#aa9ee0"
        strokeWidth="2"
      />
      <path
        d="M108 365V164Q108 75 300 -13Q492 75 492 164V365Z"
        fill="#191738"
        stroke="#635c9d"
        strokeWidth="3"
      />
      <path fill="#7d76d3" opacity=".3" d="M300 -12L114 310H486Z" />
      {[-1, 1].map((k) => (
        <g key={k} transform={'translate(300) scale(' + k + ' 1)'}>
          <path d="M183 323L120 300 175 126 186 86 247 67V320Z" fill="#49377e" />
          <path d="M213 39L178 207 140 270 187 51Z" fill="#6951a9" />
          <path d="M211 38L266 7 267 302 182 245Z" fill="#382762" />
          <path d="M244 19L262 8V246L232 211Z" fill="#58428f" />
          <path d="M113 0V102M109 98L117 98" stroke="#edc68a" strokeWidth="2" />
          <path d="M113 88L124 110 113 132 102 110Z" fill="#ffdb9d" />
          <path d="M113 88L113 132 102 110Z" fill="#fff6d6" />
          {[
            [78, 26],
            [147, 141],
            [90, 167],
            [233, 107],
            [166, 74],
            [78, 116],
          ].map(([x, y], i) => (
            <path
              key={i}
              transform={'translate(' + x + ' ' + y + ')'}
              d="M0 -7L2 -2 6 0 2 2 0 7 -2 2 -6 0 -2 -2Z"
              fill="#fff4c1"
            />
          ))}
        </g>
      ))}
      <path
        d="M4 316L96 242H504L596 316V421L534 474H66L4 421Z"
        fill="#1d1637"
        stroke="#8673bf"
        strokeWidth="3"
      />
      <path
        d="M4 316L96 242H504L596 316V398L534 451H66L4 398Z"
        fill="#4b3676"
        stroke="#e2b783"
        strokeWidth="5"
      />
      <path
        d="M22 322L101 256H499L578 322V392L528 435H72L22 392Z"
        fill="#362663"
        stroke="#a37aae"
        strokeWidth="2"
      />
      <path d="M67 451H534V474H66Z" fill="#6d5296" />
      <path d="M66 451L4 398V421L66 474Z" fill="#493673" />
      {range(9).map((i) => (
        <path
          d="M0 -6L6 0 0 6 -6 0Z"
          key={i}
          fill="#fcda92"
          transform={'translate(' + (100 + i * 50) + ' 462)'}
        />
      ))}
    </svg>
  );
});

const Marble = memo(function Marble({ tint }: { tint: number }) {
  return (
    <>
      <circle r="18.5" fill="#160e39" />
      {carve().gem([0, 0, 0], 17, 17, tones[tint], 10)}
      <circle cx="-5" cy="-7" r="3.8" fill="#fff" />
    </>
  );
});

// Start a fresh timeline on each phase change. Apply elapsed time only
// on mount so resuming a Daily Five session picks up mid-transfer.
function Transfer({
  amount,
  tint,
  slot,
  add,
  elapsed,
}: {
  amount: number;
  tint: number;
  slot: number;
  add: boolean;
  elapsed: number;
}) {
  const offset = useRef(elapsed);
  const paint = tones[tint];
  return (
    <svg className="magic-transfer" data-flow={add ? 'in' : 'out'} viewBox="0 0 600 480" aria-hidden="true">
      <g transform={'translate(' + (106 + slot * 194) + ' 293)'}>
        <ellipse className="magic-flare" cy="4" rx="44" ry="10" fill={paint[1]} />
        <path
          className="magic-flow"
          transform={add ? 'translate(0 -42)' : 'translate(0 -27) rotate(180)'}
          d="M-16 -8L0 0 16 -8 16 0 0 11 -16 0Z"
          fill="#fff6cb"
        />
        {range(amount).map((i) => {
          const x = ((i % 5) - (Math.min(5, amount - 5 * Math.floor(i / 5)) - 1) / 2) * 37;
          const y = -79 - 39 * Math.floor(i / 5);
          return (
            <g
              className="illusion-ball"
              key={i}
              style={
                {
                  '--x': x + 'px',
                  '--y': y + 'px',
                  animationDelay: i * 26 - offset.current + 'ms',
                } as CSSProperties
              }
            >
              <Marble tint={tint} />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export function Sleight(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  const add = s.phase === 'add',
    remove = s.phase === 'remove',
    picking = s.phase === 'pick';
  const transfer = add || (remove && s.removed);
  const amount = add ? s.count : s.qty,
    tint = add ? s.color : s.qColor;
  const label = amount + ' ' + colors[tint] + ' ball' + (amount === 1 ? '' : 's');
  const prompt = add
    ? 'Adding ' + label
    : remove
      ? s.removed
        ? 'Removing ' + label
        : 'No balls removed'
      : s.phase === 'ask'
        ? 'At least ' + label + '?'
        : picking
          ? 'Which cup holds the balls?'
          : s.phase === 'reveal'
            ? 'The real cup'
            : 'Watch the shuffle';
  return (
    <Arena run={run} theme="sleight" status={'Check ' + (remove ? s.checks : s.checks + 1) + '/5'} prompt={prompt}>
      <div className="magic-table" data-phase={s.phase}>
        <Stage />
        <Magician
          hand={s.phase === 'reveal' ? s.found : undefined}
          turn={picking || s.phase === 'swap' ? 0.34 : (s.slots[0] - 1) * 0.29 + 0.11}
        />
        {s.slots.map((slot, i) => (
          <button
            key={i}
            disabled={!picking}
            aria-label={'Cup ' + (slot + 1)}
            onClick={() => send(slot)}
            data-lit={!i && transfer}
            style={{
              left: (106 + slot * 194) / 6 + '%',
              opacity: i && (s.phase === 'reveal' || s.phase === 'ask' || remove) ? 0 : 1,
              zIndex: s.phase === 'swap' && s.lift === i ? 1 : 2,
              translate:
                '-50% ' +
                (s.phase === 'swap' && s.lift === i
                  ? -34 * Math.sin(Math.PI * (1 - (run.due - run.now) / 690))
                  : 0) +
                '%',
            }}
          >
            <Cup />
          </button>
        ))}
        {transfer && (
          <Transfer
            key={run.round + s.phase}
            amount={amount}
            tint={tint}
            slot={s.slots[0]}
            add={add}
            elapsed={Math.max(0, transferMs[add ? 'add' : 'remove'] - (run.due - run.now))}
          />
        )}
      </div>
      <div className="magic-answer">
        {s.phase === 'ask' && <Choices labels={['Yes', 'No']} send={send} />}
      </div>
    </Arena>
  );
}
