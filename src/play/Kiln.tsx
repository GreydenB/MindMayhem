import { useEffect, useState } from 'react';
import { Timer, Flame } from 'lucide-react';
import type { GameProps } from '../types/game';
import { usePlay } from './Arena';
import { Vessel, Workshop } from './art/Studio';
import { rules, ceramics } from './rules/Kiln';
import './strategy.css';
import './Kiln.css';

export function Kiln(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  const [preview, inspect] = useState<number>();
  const [burn, show] = useState<number>();
  const turn = Math.min(...s.ovens.map((o) => o.free));
  const end = s.review ? Math.max(...s.ovens.map((o) => o.free)) : turn;
  const now = burn ?? turn,
    animating = burn !== undefined;
  const closed = s.review && !animating;
  // Play back skipped busy turns locally. The canonical event log and
  // schedule are identical for demos, resumed games and reduced motion.
  useEffect(() => {
    if (burn === undefined) return;
    const timer = setTimeout(() => show(burn + 1 < end ? burn + 1 : undefined), 290);
    return () => clearTimeout(timer);
  }, [burn, end]);

  function decide(action: string | number) {
    inspect(undefined);
    send(action);
    if (action === 'next' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // The last order can end planning while one kiln is still firing.
    const from = action === 'wait' ? turn + 1 : turn;
    if (s.review ? s.ovens.some((o) => o.free > from) : s.ovens.every((o) => o.free > from)) show(from);
  }
  const startBy = (i: number) => s.orders[i].due - s.orders[i].length + 1;
  const remaining = s.orders
    .map((o, i) => ({ o, i }))
    .filter(({ i }) => !(s.used & (1 << i)) && now <= startBy(i));
  const arrivals = remaining.filter(({ o }) => o.start === now + 1);
  const expiring = remaining.filter(({ i }) => startBy(i) === now);
  const last = s.orders[s.last];
  const focus = s.orders[preview ?? -1] ?? last ?? s.orders[0];
  const changes = [
    expiring.length && 'Orders close for ' + expiring.map(({ o }) => ceramics[o.kind]).join(', '),
    arrivals.length && 'New orders · ' + arrivals.map(({ o }) => ceramics[o.kind]).join(', '),
    ...s.ovens
      .filter((o) => o.free === now + 1 && o.item >= 0)
      .map((o) => ceramics[s.orders[o.item].kind] + ' finishes'),
  ].filter(Boolean);
  return (
    <div className="strategy-game pottery">
      <header>
        <span>Day {run.round + 1} / 3</span>
        <b>{closed ? 'Shop closed' : 'Turn ' + now + ' of ' + s.end}</b>
        <span>{s.earned} coins</span>
      </header>
      <div className="kiln-studio">
        <Workshop kind={focus.kind} />
        <div className="kiln-ledger" aria-live="polite">
          <strong>{ceramics[focus.kind]}</strong>
          {s.ovens.map(({ free, item }, i) => {
            const order = s.orders[item],
              left = closed ? 0 : Math.max(0, free - now);
            return (
              <div className="firing" key={i}>
                <span>
                  <Flame size={14} /> Kiln {i + 1}{' '}
                  <b>{left ? left + ' turn' + (left > 1 ? 's' : '') + ' left' : closed ? 'Done' : 'Ready'}</b>
                </span>
                {order ? (
                  <>
                    <small>
                      {ceramics[order.kind]} · {left ? 'Firing' : 'Collected'}
                    </small>
                    <progress
                      value={order.length - left}
                      max={order.length}
                      aria-label={ceramics[order.kind] + ' firing progress'}
                    />
                  </>
                ) : (
                  <small>{s.review ? 'Unused' : 'Choose a ready order'}</small>
                )}
              </div>
            );
          })}
        </div>
      </div>
      {closed ? (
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
          <button className="commit" onClick={() => decide('next')}>
            {run.round === 2 ? 'See results' : 'Open next day'}
          </button>
        </>
      ) : (
        <>
          <div className="kiln-next">
            <div>
              <b>{now >= s.end ? 'At closing' : 'Turn ' + (now + 1)}</b>{' '}
              {changes.length ? changes.join(' · ') : 'No orders change'}
            </div>
            <button className="wait" disabled={animating} onClick={() => decide('wait')}>
              <Timer size={17} />
              Wait 1 turn
            </button>
          </div>
          <small>
            {animating
              ? 'Firing · Busy turns advance automatically'
              : 'Tap to fire · Busy turns advance automatically'}
          </small>
          <div className="orders">
            {s.orders.map((o, i) => {
              const started = !!(s.used & (1 << i));
              const oven = s.ovens.find((v) => v.item === i && v.free > now);
              const state = started
                ? oven
                  ? 'Firing'
                  : 'Collected'
                : now > startBy(i)
                  ? 'Closed'
                  : now < o.start
                    ? 'Upcoming'
                    : 'Fire';
              const finish = now + o.length - 1;
              return (
                <button
                  key={i}
                  disabled={animating || state !== 'Fire'}
                  data-order={i}
                  data-state={state}
                  onMouseEnter={() => inspect(i)}
                  onMouseLeave={() => inspect(undefined)}
                  onFocus={() => inspect(i)}
                  onBlur={() => inspect(undefined)}
                  onClick={() => decide(i)}
                >
                  <Vessel kind={o.kind} />
                  <span>
                    <b>{ceramics[o.kind]}</b>
                    <small>
                      Turns {o.start}–{o.due} · {o.length} turn{o.length > 1 ? 's' : ''}
                    </small>
                    <em>
                      {oven
                        ? oven.free - now + ' left'
                        : state === 'Fire'
                          ? (startBy(i) === now ? 'Last chance · ' : '') + 'Finish T' + finish
                          : state === 'Upcoming'
                            ? 'Starts T' + o.start
                            : state}
                    </em>
                  </span>
                  <span>
                    <b>+{o.reward}</b>
                    {!animating && state === 'Fire' && <strong>Fire</strong>}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
