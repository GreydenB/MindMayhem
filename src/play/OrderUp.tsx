import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { rules, meals, clue } from './rules/OrderUp';
import './OrderUp.css';
const dishes = [
  <>
    <path fill="#c06c49" d="M7 29Q45 -6 94 22L54 95Z" />
    <path fill="#ffdc73" d="M13 37Q47 9 86 30L54 87Z" />
    <path fill="#d34441" d="M26 38H41V51H26ZM55 30H72V44H55ZM47 57H61V70H47Z" />
  </>,
  <>
    <path fill="#59a363" d="M3 61L13 26 31 34 36 18 51 26 65 15 80 35 92 32 96 67Z" />
    <path fill="#f9be54" d="M5 77Q11 -5 96 50V75Z" />
    <path fill="#ce7041" d="M5 77Q42 23 96 50V75Z" />
  </>,
  <>
    <path fill="#7eacc7" d="M4 43Q49 133 96 43Z" />
    <ellipse cx="50" cy="42" rx="48" ry="25" fill="#d6eeec" />
    <ellipse cx="50" cy="43" rx="39" ry="17" fill="#ef7d45" />
    <path fill="#84af57" d="M34 35Q60 33 56 54Z" />
  </>,
  <>
    <path fill="#a15351" d="M16 38L88 29V81H16Z" />
    <path fill="#ffd791" d="M16 55H88V65H16Z" />
    <path fill="#ffbed0" d="M12 44L66 8 90 29V44Z" />
    <circle cx="58" cy="18" r="10" fill="#ce315a" />
  </>,
  <>
    <rect x="8" y="34" width="84" height="50" rx="22" fill="#864030" />
    <path fill="#ffb558" d="M8 42Q10 -14 90 29L93 42ZM8 69H92Q84 97 13 83Z" />
    <path fill="#94ce68" d="M3 45H98L74 60 55 53 28 59Z" />
  </>,
  <>
    <rect x="7" y="25" width="86" height="57" rx="24" fill="#fff5da" />
    <rect x="2" y="17" width="96" height="37" rx="18" fill="#ff8065" />
    <path fill="#18394a" d="M39 17H60V83H39Z" />
  </>,
];
export function Meal({ id = 0 }: { id?: number }) {
  return <svg viewBox="0 0 100 100">{dishes[id]}</svg>;
}
export function OrderUp(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  return (
    <Arena
      run={run}
      theme="diner"
      status={'Table ' + (run.round + 1) + '/5'}
      prompt={s.selected >= 0 ? 'Seat the ' + meals[s.selected].toLowerCase() : 'Serve from the clues'}
    >
      <div className="order-slip">
        {s.clues.map((c, i) => (
          <div key={i}>{clue(c)}</div>
        ))}
      </div>
      <div className="plates">
        {s.plates.map((m, i) => (
          <button
            key={i}
            onClick={() => send(i)}
            aria-label={'Seat ' + (i + 1) + (m < 0 ? '' : ' ' + meals[m])}
          >
            <i
              style={{
                background: ['#cd7850', '#f5c692', '#95554a'][i % 3],
                borderTopColor: ['#533651', '#6e3725', '#362b42', '#da994e'][i % 4],
              }}
            />
            <span>{m < 0 ? i + 1 : <Meal id={m} />}</span>
          </button>
        ))}
      </div>
      <div className="kitchen">
        {s.tray.map((i) => (
          <button
            key={i}
            aria-pressed={s.selected === i}
            disabled={s.plates.includes(i)}
            onClick={() => send('m' + i)}
          >
            <Meal id={i} />
            {meals[i]}
          </button>
        ))}
      </div>
      <div className="tools">
        <button className="action" disabled={s.plates.includes(-1)} onClick={() => send('serve')}>
          Serve
        </button>
        {s.advanced && <button onClick={() => send('none')}>Impossible</button>}
      </div>
    </Arena>
  );
}
