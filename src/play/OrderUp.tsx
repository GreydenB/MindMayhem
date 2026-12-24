import { Diner } from './art/Diner';
import { CircleCheck, CircleX } from 'lucide-react';
import { useMemo, useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { rules, meals, clueLines, canServe } from './rules/OrderUp';
import './OrderUp.css';
const dishes = [
  <>
    <path fill="#c06c49" d="M7 29L22 14 47 7 73 11 94 22V30L54 95 7 35Z" />
    <path fill="#ffdc73" d="M13 32L34 20 60 17 86 26 54 85Z" />
    <path d="M7 29L22 14 47 7 73 11 94 22 57 13 31 17Z" fill="#ffb75b" />
    <path d="M60 17L86 26 54 85Z" fill="#f6994d" />
    <path fill="#d34441" d="M26 38H41V51H26ZM55 30H72V44H55ZM47 57H61V70H47Z" />
  </>,
  <>
    <path fill="#59a363" d="M3 61L13 26 31 34 36 18 51 26 65 15 80 35 92 32 96 67Z" />
    <path fill="#f9be54" d="M5 77L11 46 25 28 45 23 67 28 96 50V75Z" />
    <path d="M22 41L28 27 53 28 77 38 43 41Z" fill="#ed6641" />
    <path fill="#ce7041" d="M5 77L36 48 64 40 96 50V75Z" />
  </>,
  <>
    <path fill="#7eacc7" d="M4 43L23 75 40 87H60L77 75 96 43Z" />
    <path fill="#5173a1" d="M44 86L61 60 96 43 77 75 60 87Z" />
    <ellipse cx="50" cy="42" rx="48" ry="25" fill="#d6eeec" />
    <ellipse cx="50" cy="43" rx="39" ry="17" fill="#ef7d45" />
    <path fill="#84af57" d="M34 35Q60 33 56 54Z" />
  </>,
  <>
    <path fill="#a15351" d="M10 42L88 29V76L60 91 10 79Z" />
    <path fill="#ffd791" d="M10 52L60 63 88 49V60L60 75 10 64Z" />
    <path fill="#ffbed0" d="M10 42L68 10 90 29V40L60 55 10 46Z" />
    <path d="M10 42L68 10 90 29 60 45Z" fill="#fff1d1" />
    <path d="M60 45L88 30V76L60 91Z" fill="#6a254c60" />
    <path d="M51 15L60 8H69L76 15 73 26 60 30 51 24Z" fill="#ce315a" />
    <path d="M51 15L60 8H69L60 20Z" fill="#ff8084" />
  </>,
  <>
    <rect x="8" y="34" width="84" height="50" rx="22" fill="#864030" />
    <path fill="#ffb558" d="M8 42L14 24 34 14 67 14 86 25 93 42ZM8 69H92L80 83 29 87 13 83Z" />
    <path d="M67 14L86 25 93 42 63 42 72 27ZM8 69L46 79 92 69 80 83 29 87 13 83Z" fill="#df7940" />
    <path d="M14 24L34 14 67 14 48 25Z" fill="#ffdf83" />
    <path fill="#94ce68" d="M3 45H98L74 60 55 53 28 59Z" />
  </>,
  <>
    <rect x="7" y="25" width="86" height="57" rx="24" fill="#fff5da" />
    <rect x="2" y="17" width="96" height="37" rx="18" fill="#ff8065" />
    <path d="M8 53L92 53 85 71 59 81 25 81Z" fill="#eed4b2" />
    <path d="M6 32L24 17 42 17 22 37ZM58 40L74 17 89 23 74 38Z" fill="#ffc29a" />
    <path d="M2 37H98L88 56H14Z" fill="#de514a" />
    <path fill="#18394a" d="M39 17H60V83H39Z" />
  </>,
];
export function Meal({ id = 0 }: { id?: number }) {
  return <svg viewBox="0 0 100 100">{dishes[id]}</svg>;
}

type Drag = { meal: number; x: number; y: number; target: number | 'kitchen' };

function destination(x: number, y: number) {
  const element = document.elementFromPoint(x, y);
  const plate = element?.closest<HTMLElement>('[data-plate]');
  if (plate) return Number(plate.dataset.plate);
  return element?.closest('.diner .kitchen') ? 'kitchen' : -1;
}

function useMealDrag(send: (input: string | number) => void) {
  const [drag, setDrag] = useState<Drag | null>(null);
  const pointer = useRef({ x: 0, y: 0, moved: false, touch: false });

  function controls(meal: number, action: string | number) {
    return {
      onPointerDown(e: PointerEvent<HTMLButtonElement>) {
        if (!e.isPrimary || e.button !== 0 || e.currentTarget.disabled) return;
        pointer.current = { x: e.clientX, y: e.clientY, moved: false, touch: e.pointerType === 'touch' };
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onPointerMove(e: PointerEvent<HTMLButtonElement>) {
        if (!e.isPrimary || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const start = pointer.current;
        const x = e.clientX,
          y = e.clientY;
        if (!start.moved && Math.hypot(x - start.x, y - start.y) < 7) return;
        start.moved = true;
        if (meal < 0) return;
        setDrag({ meal, x, y, target: destination(x, y) });
      },
      onPointerUp(e: PointerEvent<HTMLButtonElement>) {
        if (!e.isPrimary || e.button !== 0 || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        if (!pointer.current.moved) {
          // Mobile browsers can suppress the first click following a drag.
          if (pointer.current.touch) send(action);
          return;
        }
        if (meal < 0) return;
        setDrag(null);
        const target = destination(e.clientX, e.clientY);
        if (target === -1 || target === action) return;
        if (target === 'kitchen' && typeof action !== 'number') return;
        send('drop:' + meal + ':' + target);
      },
      onLostPointerCapture: () => setDrag(null),
      onClick(e: MouseEvent<HTMLButtonElement>) {
        // Keep keyboard activation, but ignore clicks already handled on release.
        if (!e.detail || (!pointer.current.moved && !pointer.current.touch)) send(action);
      },
    };
  }
  return { drag, controls };
}

export function OrderUp(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, { escape: 'cancel' });
  const { drag, controls } = useMealDrag(send);
  const source = s.selected < 0 ? -1 : s.plates.indexOf(s.selected);
  const selectedMeal = meals[s.selected]?.toLowerCase();
  const lines = useMemo(() => clueLines(s.clues), [s.clues]);
  const feedback = s.served || !!s.lastMiss;
  return (
    <Arena
      run={run}
      theme="diner"
      showResponse={false}
      status={'Table ' + (run.round + 1) + (run.untimed ? '/5' : '/5 · Misses ' + s.errors + '/' + s.maxMisses)}
      prompt={
        source >= 0
          ? 'Move or swap the ' + selectedMeal
          : selectedMeal
            ? 'Seat the ' + selectedMeal
            : 'Serve from the clues'
      }
    >
      <div className="order-slip">
        {lines.map((line) => (
          <div key={line} className={line.includes(',') ? 'seat-list' : undefined}>{line}</div>
        ))}
      </div>
      <div className="plates" data-ok={feedback ? run.good : undefined}>
        {s.plates.map((m, i) => (
          <button
            key={i}
            {...controls(m, i)}
            data-plate={i}
            data-filled={m >= 0}
            data-dragging={drag?.meal === m}
            data-target={drag?.target === i}
            aria-pressed={source === i}
            disabled={s.served}
            aria-label={'Seat ' + (i + 1) + (m < 0 ? '' : ' ' + meals[m])}
          >
            <Diner seat={i} />
            <span>{m < 0 ? i + 1 : <Meal id={m} />}</span>
          </button>
        ))}
      </div>
      <div className="kitchen" data-target={drag?.target === 'kitchen' && s.plates.includes(drag.meal)}>
        {s.tray.map((i) => (
          <button
            key={i}
            {...controls(i, 'm' + i)}
            data-dragging={drag?.meal === i && !s.plates.includes(i)}
            aria-pressed={source < 0 && s.selected === i}
            disabled={s.served || s.plates.includes(i)}
          >
            <Meal id={i} />
            {meals[i]}
          </button>
        ))}
      </div>
      {drag && (
        <div aria-hidden="true" className="meal-in-hand" style={{ left: drag.x, top: drag.y }}>
          <Meal id={drag.meal} />
        </div>
      )}
      <div className="order-result" role="status" aria-atomic="true">
        {feedback ? (
          <span key={run.attempts} data-ok={run.good}>
            {run.good ? <CircleCheck aria-hidden /> : <CircleX aria-hidden />}
            <strong>{run.good ? 'Correct!' : 'Incorrect'}</strong>
            <small>{run.feedback}</small>
          </span>
        ) : (
          <span>{run.correct} correct · {run.attempts - run.correct} missed</span>
        )}
      </div>
      <div className="tools">
        <button className="action" disabled={!canServe(s)} onClick={() => send('serve')}>
          Serve
        </button>
        {s.advanced && (
          <button disabled={s.served || s.triedImpossible} onClick={() => send('none')}>
            Impossible
          </button>
        )}
      </div>
    </Arena>
  );
}
