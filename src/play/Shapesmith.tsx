import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { legacyRules, speedBonus, rules, forms } from './rules/Shapesmith';
import './Shapesmith.css';
import { useState, useId } from 'react';
const colors = [
  '#ffb375',
  '#88efdd',
  '#9eafff',
  '#ff789c',
  '#abe687',
  '#f1de88',
  '#ddaaff',
  '#6bcaef',
  '#f59779',
];
export function Shapesmith(props: GameProps) {
  const legacy = (props.challenge?.rulesVersion ?? 6) < 6;
  const { s, run, send } = usePlay(props, legacy ? legacyRules : rules, {
    q: 'left',
    e: 'right',
    arrowleft: 'left',
    arrowright: 'right',
    r: 'right',
  });
  const [drag, setDrag] = useState<{ x: number; y: number; id: number; scale: number; touch: boolean } | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const id = useId();
  const glaze = (i: number) => 'url(#' + id + '-' + i + ')';
  const stone = (i: number) => {
    const p = s.pieces[i];
    return (
      <g transform={'translate(' + -p.cx + ' ' + -p.cy + ')'}>
        <path d={p.d} fill={glaze(i)} stroke="#ffeac2" strokeWidth="1" />
      </g>
    );
  };
  const inspectId = drag?.touch ? drag.id : hovered;
  const turns = s.turns.reduce((a, b) => a + b, 0);
  const required = s.minimum.reduce((a, b) => a + b, 0);
  return (
    <Arena
      run={run}
      theme="mosaics"
      status={'Frame ' + (run.round + 1) + (run.untimed ? '/4' : '/4 · Misses ' + s.errors + '/5')}
      prompt={
        <>
          {forms[s.id][0]}
          {!legacy && !run.untimed && (
            <span
              className="stone-count"
              role="group"
              aria-label="Frame turns and available bonus"
              data-over={turns > required}
            >
              Turns {turns} of {required}
              {s.pick >= 0 && <small> · Speed +{speedBonus(s, run.elapsed)}</small>}
            </span>
          )}
        </>
      }
    >
      <svg className="frame" viewBox="0 0 100 100">
        <defs>
          <linearGradient id={id + '-well'} x2=".68" y2="1">
            <stop stopColor="#1d193c" />
            <stop offset=".6" stopColor="#312b58" />
            <stop offset=".61" stopColor="#393067" />
          </linearGradient>
          {colors.map((c, i) => (
            <linearGradient id={id + '-' + i} key={c} x2=".6" y2="1">
              <stop offset=".25" stopColor={'color-mix(in srgb,' + c + ',white 34%)'} />
              <stop offset=".26" stopColor={c} />
              <stop offset=".76" stopColor={c} />
              <stop offset=".77" stopColor={'color-mix(in srgb,' + c + ',#261447 24%)'} />
            </linearGradient>
          ))}
        </defs>
        {s.pieces.map((p, i) => (
          <path
            key={i}
            role="button"
            tabIndex={s.locked[i] ? -1 : 0}
            aria-label={'Space ' + (i + 1)}
            data-slot={i}
            fill={s.locked[i] ? glaze(i) : 'url(#' + id + '-well)'}
            stroke="#f9d6ac"
            strokeWidth=".9"
            d={p.d}
            onClick={() => send(i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') send(i);
            }}
          />
        ))}
      </svg>
      <div className="stone-tray">
        {s.order.map((i) => (
          <button
            key={i}
            aria-label={'Stone ' + (i + 1)}
            disabled={s.locked[i]}
            aria-pressed={i === s.pick}
            onClick={() => send('p' + i)}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse' && !s.locked[i]) setHovered(i);
            }}
            onPointerLeave={() => {
              setHovered((cur) => (cur === i ? null : cur));
            }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              send('p' + i);
              setHovered(null);
              setDrag({
                x: e.clientX,
                y: e.clientY,
                id: i,
                scale: document.querySelector('.mosaics .frame')!.getBoundingClientRect().width,
                touch: e.pointerType !== 'mouse',
              });
            }}
            onPointerMove={(e) => {
              if (drag) setDrag({ ...drag, x: e.clientX, y: e.clientY });
            }}
            onPointerCancel={() => setDrag(null)}
            onPointerUp={(e) => {
              const slot = document.elementFromPoint(e.clientX, e.clientY)?.getAttribute('data-slot');
              if (slot != null) send(slot);
              setDrag(null);
            }}
          >
            <svg viewBox="-50 -50 100 100" style={{ rotate: s.angles[i] + 'deg' }}>
              {stone(i)}
            </svg>
          </button>
        ))}
      </div>
      <div className="tools">
        <button onClick={() => send('left')}>↶ 45°</button>
        <button onClick={() => send('right')}>45° ↷</button>
      </div>
      {inspectId !== null && s.pieces[inspectId] && !s.locked[inspectId] && (
        <div className="stone-loupe" aria-hidden="true">
          <svg viewBox="-50 -50 100 100" style={{ rotate: s.angles[inspectId] + 'deg' }}>
            {stone(inspectId)}
          </svg>
        </div>
      )}
      {drag && (
        <svg
          viewBox="-50 -50 100 100"
          style={{
            position: 'fixed',
            pointerEvents: 'none',
            width: drag.scale,
            left: drag.x,
            top: drag.y,
            translate: drag.touch ? '-50% -90%' : '-50% -50%',
            opacity: 0.9,
            rotate: s.angles[drag.id] + 'deg',
          }}
        >
          {stone(drag.id)}
        </svg>
      )}
    </Arena>
  );
}
