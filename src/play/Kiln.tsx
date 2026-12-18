import { Timer, Flame } from 'lucide-react';
import type { GameProps } from '../types/game';
import { usePlay } from './Arena';
import { Vessel, Workshop } from './art/Studio';
import { rules, ceramics } from './rules/Kiln';
import './strategy.css';

export function Kiln(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  const turn = Math.min(...s.ovens.map((o) => o.free));
  const active = s.ovens.reduce((bits, o, i) => (o.free > turn && !s.review ? bits | (1 << i) : bits), 0);
  const last = s.orders[s.last];
  return (
    <div className="strategy-game pottery">
      <header>
        <span>Day {run.round + 1} / 3</span>
        <b>{s.review ? 'Shop closed' : 'Turn ' + turn + ' of ' + s.end}</b>
        <span>{s.earned} coins</span>
      </header>
      <Workshop count={s.ovens.length} active={active} customer={last?.kind ?? 0} />
      {s.review ? (
        <>
          <div className="wares">
            {s.orders.map((o, i) => (s.used & (1 << i) ? <Vessel key={i} kind={o.kind} /> : null))}
          </div>
          <div className="insight kiln-summary" role="status">
            <strong>
              {s.earned} coins · Best possible {s.target}
            </strong>
            <p>{s.tip || 'Perfect schedule. Every turn kept the best payout possible.'}</p>
          </div>
          <button className="commit" onClick={() => send('next')}>
            {run.round === 2 ? 'See results' : 'Open next day'}
          </button>
        </>
      ) : (
        <>
          <div className="ovens">
            {s.ovens.map(({ free, item }, i) => (
              <span key={i}>
                <Flame size={15} /> Kiln {i + 1} ·{' '}
                {free > turn ? ceramics[s.orders[item].kind] + ' until turn ' + (free - 1) : 'Ready'}
              </span>
            ))}
          </div>
          <small>Tap to fire · Finish by the last turn in the window</small>
          <div className="orders" data-long={s.orders.length > 7}>
            {s.orders.map((o, i) => {
              const started = !!(s.used & (1 << i));
              const firing = s.ovens.some((v) => v.item === i && v.free > turn);
              const lost = !started && turn + o.length - 1 > o.due;
              const future = turn < o.start;
              const state = started
                ? firing
                  ? 'Firing'
                  : 'Collected'
                : lost
                  ? 'Closed'
                  : future
                    ? 'Upcoming'
                    : 'Fire';
              return (
                <button
                  key={i}
                  disabled={state !== 'Fire'}
                  data-order={i}
                  data-state={state}
                  onClick={() => send(i)}
                >
                  <Vessel kind={o.kind} />
                  <span>
                    <b>{ceramics[o.kind]}</b>
                    <small>
                      Turns {o.start}–{o.due}
                    </small>
                  </span>
                  <span>
                    <b>+{o.reward}</b>
                    <small>
                      {o.length} turn{o.length > 1 ? 's' : ''}
                    </small>
                  </span>
                  <em>{state}</em>
                </button>
              );
            })}
          </div>
          <button className="wait" onClick={() => send('wait')}>
            <Timer size={17} /> Wait one turn
          </button>
          <small>Busy turns advance automatically. Each firing guarantees the coins shown.</small>
        </>
      )}
    </div>
  );
}
