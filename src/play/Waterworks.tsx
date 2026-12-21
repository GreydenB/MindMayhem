import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { rules } from './rules/Waterworks';
import './Waterworks.css';
export function Waterworks(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  return (
    <Arena
      run={run}
      theme="aqua"
      status={'Channel ' + (run.round + 1) + (run.untimed ? '/5' : '/5 · Misses ' + s.errors + '/4')}
      prompt={s.shown ? s.hint : 'Complete the channel →'}
    >
      <div className="viaduct" data-flow={s.flow}>
        {s.seq.map((v, i) => (
          <div key={i}>
            <button disabled={!s.missing.includes(i)} aria-label={'Gate ' + (i + 1)} onClick={() => send(i)}>
              {s.missing.includes(i) ? (s.tray[s.slots[i]] ?? '?') : v}
            </button>
            <svg viewBox="0 0 50 100">
              <path fill="#bc777d" d="M0 0H51V94H42V52Q25 12 8 52V94H0Z" />
              <path fill="#794b6e" d="M7 94V50Q25 10 43 50V94L38 88V51Q25 26 8 54Z" />
              <path fill="#ee9e84" d="M0 17H51V23H0ZM0 30H25L7 50V91H0Z" />
              <path fill="#ffe8ae" d="M0 45H8V51H0ZM42 45H51V51H42ZM19 27H31L28 36H22Z" />
              <path fill="#a4566c" d="M24 28L28 32 24 36 20 32Z" />
              <path fill="#ffdea4" d="M0 0H51V18H0ZM0 25H51V29H0ZM0 82H8V87H0ZM42 82H51V87H42Z" />
              <path fill="#b46770" d="M0 5H51V11H0Z" />
              <path fill="#ffe7b6" d="M0 87H8L11 97H0ZM42 87H51V97H39Z" />
              <path fill="#854c70" d="M38 88L42 87 39 97 35 94Z" />
            </svg>
          </div>
        ))}
      </div>
      <div className="tools valves">
        {s.tray.map((v, i) => (
          <button
            key={i}
            disabled={s.slots.includes(i)}
            aria-pressed={s.pick === i}
            onClick={() => send('v' + i)}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="tools">
        <button disabled={s.shown} onClick={() => send('hint')}>
          Hint −35
        </button>
        <button
          className="action"
          disabled={s.flow || s.missing.some((i) => s.slots[i] === -1)}
          onClick={() => send('test')}
        >
          Release
        </button>
      </div>
    </Arena>
  );
}
