import type { GameProps } from '../types/game';
import { Arena, Choices, usePlay } from './Arena';
import { range } from './engine';
import { rules } from './rules/Sleight';
import './Sleight.css';
const colors = ['ruby', 'blue', 'gold', 'mint', 'pink'],
  inks = ['#e93a51', '#368bff', '#ffc129', '#47e4a7', '#fa85ef'];
export function Magician({ hand }: { hand?: boolean }) {
  return (
    <svg viewBox="0 0 210 200" className="host">
      <path d="M24 200L36 151 103 129 171 151 187 200" fill="#1a1635" />
      <path d="M62 138L104 196 148 138" fill="#fbe6ba" />
      <path fill="#52417a" d="M52 151L82 139 97 200ZM159 151L130 139 113 200Z" />
      <path d="M82 140L105 150 128 140V163L105 154 82 163Z" fill="#c396ff" />
      <path d="M55 65H155L147 111 119 138H93L63 112Z" fill="#ffcc99" />
      <path fill="#d98774" d="M105 72H155L147 111 119 138 105 128 134 105Z" />
      <path fill="#201738" d="M42 60L67 56 59 8 148 8 142 56 171 61 165 73H47Z" />
      <path fill="#674597" d="M69 14H97V45L75 46Z" />
      <path fill="#9850de" d="M65 42H144L142 57H67Z" />
      <path d="M75 86L87 82M118 82L130 86" fill="none" stroke="#332047" strokeWidth="4" />
      <path
        fill="#271735"
        d="M81 90H88V99H81ZM119 90H126V99H119ZM105 107Q100 100 87 109Q74 115 69 103Q72 126 105 113Q137 126 141 103Q135 115 122 109Q110 100 105 107"
      />
      <path
        d={hand === undefined ? 'M94 122Q105 128 116 122' : 'M91 120Q105 137 119 120Z'}
        fill="#98445f"
        stroke="#773444"
        strokeWidth="2"
      />
      {hand !== undefined && (
        <g transform={hand ? 'translate(5 93)' : 'translate(52 145) rotate(180)'}>
          <path fill="#fff1cf" d="M4 48V27L16 18 21 1Q32 -1 28 22H48L43 49Z" />
          <path fill="#bf9dfa" d="M3 48H44V58H3Z" />
        </g>
      )}
    </svg>
  );
}
export function Sleight(props: GameProps) {
  const { s, run, send } = usePlay(props, rules),
    add = s.phase === 'add',
    remove = s.phase === 'remove',
    show = ['reveal', 'ask', 'remove'].includes(s.phase);
  const amount = add ? s.count : s.qty,
    tint = add ? s.color : s.qColor;
  const label = amount + ' ' + colors[tint] + ' ball' + (amount === 1 ? '' : 's');
  return (
    <Arena
      run={run}
      theme="sleight"
      status={s.checks + '/5 checks'}
      prompt={
        add
          ? 'Adding ' + label
          : s.phase === 'ask'
            ? 'At least ' + label + '?'
            : remove
              ? s.removed
                ? 'Removing ' + label
                : 'No balls removed'
              : s.phase === 'pick'
                ? 'Which cup holds the balls?'
                : show
                  ? 'The real cup'
                  : 'Watch the shuffle'
      }
    >
      <Magician hand={s.phase === 'reveal' ? s.found : undefined} />
      <div className="magic-table">
        {s.slots.map((slot, i) => (
          <button
            key={i}
            disabled={s.phase !== 'pick'}
            style={{
              translate:
                s.phase === 'swap' && i === s.lift
                  ? '0 ' + -28 * Math.sin(Math.PI * Math.min(1, 1 - (run.due - run.now) / 690)) + '%'
                  : undefined,
              left: slot * 33.33 + 4 + '%',
              visibility: show && i ? 'hidden' : 'visible',
            }}
            aria-label={'Cup ' + (slot + 1)}
            onClick={() => send(slot)}
          >
            {!i && (add || (remove && s.removed)) && (
              <span className={add ? 'adding' : 'taking'}>
                {range(amount).map((j) => (
                  <i key={j} style={{ backgroundColor: inks[tint] }} />
                ))}
              </span>
            )}
            <svg viewBox="0 0 100 100">
              <path fill="#a479db" d="M7 88L22 10H78L93 88Z" />
              <path fill="#54467d" d="M39 88L47 10H78L93 88Z" />
              <path fill="#302946" d="M69 88L63 10H78L93 88Z" />
              <path fill="#ffcd88" d="M19 8H81V16H19ZM4 83H96V93H4ZM50 30L64 50 50 70 36 50Z" />
            </svg>
          </button>
        ))}
      </div>
      <div className="magic-answer">
        {s.phase === 'ask' && <Choices labels={['Yes', 'No']} send={send} />}
      </div>
    </Arena>
  );
}
