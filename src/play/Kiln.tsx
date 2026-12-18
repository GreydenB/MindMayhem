import { useEffect, useState, type CSSProperties } from 'react';
import { Timer, Flame, Coins, Sparkles } from 'lucide-react';
import type { GameProps } from '../types/game';
import { usePlay } from './Arena';
import { range } from './engine';
import { Vessel, Workshop } from './art/Studio';
import { ceramics } from './rules/Kiln';
import { workshopRules, decision, lastStart, timeline } from './kilnTimeline';
import './strategy.css';
import './Kiln.css';

const turnMs = 1300;
function span(first: number, last: number) {
  return 'T' + first + (last > first ? '–' + last : '');
}
const duration = (n: number) => n + ' turn' + (n === 1 ? '' : 's');
type Row = ReturnType<typeof timeline>[number];
function name(row: Row) {
  return ceramics[row.order.kind];
}

function Schedule({
  rows,
  turn,
  end,
  selected,
  locked,
  choose,
}: {
  rows: Row[];
  turn: number;
  end: number;
  selected?: number;
  locked: boolean;
  choose: (i: number) => void;
}) {
  const turns = range(end).map((t) => t + 1);
  return (
    <section className="kiln-schedule" aria-label="Pottery schedule">
      <div className="kiln-columns">
        <b>Orders ({rows.length})</b>
        <div className="kiln-track">
          {turns.map((t) => (
            <span key={t} aria-current={turn === t ? 'step' : undefined}>
              {t}
            </span>
          ))}
        </div>
        <b>Status</b>
      </div>
      {rows.map((row) => {
        const { i, order: o, job, finish, done, left, status } = row;
        const preview = selected === i && (status === 'Available' || status === 'Upcoming') && !locked;
        const first = Math.max(turn, o.start);
        const message = status === 'Firing' ? done + '/' + o.length + ' · ' + left + ' left' : status;
        return (
          <button
            key={i}
            type="button"
            data-order={i}
            data-state={status}
            className="kiln-row"
            disabled={locked}
            onClick={() => choose(i)}
            aria-pressed={i === selected}
            aria-label={
              name(row) +
              ', ' +
              o.reward +
              ' coins, opens turn ' +
              o.start +
              ', due turn ' +
              o.due +
              ', ' +
              duration(o.length) +
              ', ' +
              status +
              (job ? ', ' + done + ' done, ' + left + ' left' : '')
            }
          >
            <span className="kiln-ticket">
              <Vessel kind={o.kind} />
              <span>
                <b>
                  {name(row)} <em>+{o.reward}</em>
                </b>
                <small>
                  {span(o.start, o.due)} · {duration(o.length)}
                </small>
              </span>
            </span>
            <span className="kiln-track" aria-hidden="true">
              {turns.map((t) => {
                const firing = job && t >= job.start && t <= finish;
                const slot = firing
                  ? t < job.start + done
                    ? 'fired'
                    : 'heating'
                  : preview && t >= first && t < first + o.length
                    ? 'preview'
                    : t >= o.start && t <= o.due
                      ? 'window'
                      : '';
                return <i key={t} data-slot={slot} data-deadline={t === o.due} data-current={t === turn} />;
              })}
            </span>
            <span className="kiln-status">
              {status === 'Firing' ? (
                <>
                  Firing<small>{message}</small>
                </>
              ) : (
                message
              )}
            </span>
          </button>
        );
      })}
      <footer>
        <span>Order window</span>
        <span>Deadline</span>
        <span>Preview</span>
      </footer>
    </section>
  );
}

export function Kiln(props: GameProps) {
  const { s, run, send } = usePlay(props, workshopRules);
  const [selected, inspect] = useState<number>();
  const [burn, show] = useState<number>();
  const end = decision(s);
  const now = burn ?? end;
  const busy = burn !== undefined;
  const closed = s.review && !busy;
  // The canonical action has already advanced to the next decision. Paint
  // each intervening turn once, including waits and the last turn of a day.
  useEffect(() => {
    if (burn === undefined) return;
    const timer = setTimeout(() => show(burn + 1 < end ? burn + 1 : undefined), turnMs);
    return () => clearTimeout(timer);
  }, [burn, end]);

  const rows = timeline(s, now);
  const active = rows.filter((row) => row.status === 'Firing');
  const justDone = rows.filter((row) => row.finish === now - 1 && row.job);
  const available = rows.filter((row) => row.status === 'Available');
  const chosen = selected !== undefined ? rows[selected] : undefined;
  const focus =
    chosen ??
    justDone[0] ??
    active.find((row) => row.i === s.last) ??
    active[0] ??
    available[0] ??
    rows[s.last] ??
    rows.find((row) => row.status === 'Upcoming') ??
    rows[0];
  const preview = !busy && !closed && chosen?.status === 'Available';
  const finished = justDone.includes(focus);
  const firing = focus.status === 'Firing';

  function decide(input: number | 'wait' | 'next') {
    if (busy || props.demo || (typeof input === 'number' && !preview)) return;
    inspect(undefined);
    send(input);
    if (input !== 'next' && decision(s) > now) show(now);
  }
  // Forecast the next boundary using the pending selection. Until an
  // order is selected this describes waiting a turn.
  const closing = rows.filter(
    (row) => !row.job && !(preview && row === chosen) && lastStart(row.order) === now,
  );
  const arriving = rows.filter((row) => row.order.start === now + 1);
  const ready = active.filter((row) => row.left === 1);
  if (preview && focus.order.length === 1) ready.push(focus);
  const changes = [
    closing.length > 0 && 'Expires · ' + closing.map(name).join(', '),
    ready.length > 0 && 'Finishes · ' + ready.map(name).join(', '),
    arriving.length > 0 && 'Opens · ' + arriving.map(name).join(', '),
  ].filter(Boolean);
  function orderDetail() {
    const { order, done, left } = focus;
    if (preview) return 'Fire ' + span(now, now + order.length - 1) + ' · Due T' + order.due;
    if (firing) return done + ' of ' + order.length + ' done · ' + duration(left) + ' left';
    if (finished) return 'Firing complete';
    if (busy) return 'Advancing one turn…';
    if (chosen?.status === 'Upcoming')
      return 'Earliest firing · ' + span(order.start, order.start + order.length - 1);
    if (chosen) return focus.status;
    return available.length ? 'Choose an order to preview' : 'Wait for the next order';
  }
  return (
    <div className="strategy-game pottery" style={{ '--turn-time': turnMs + 'ms' } as CSSProperties}>
      <header>
        <span>Day {run.round + 1} / 3</span>
        <div className="kiln-turn" role="status">
          <b>{closed ? 'Shop closed' : 'Turn ' + now + ' of ' + s.end}</b>
          <div key={now} data-running={busy}>
            <i />
          </div>
        </div>
        <span>
          <Coins size={17} />
          {s.earned} coins
        </span>
      </header>
      <div className="kiln-layout">
        <div className="kiln-counter">
          <Workshop
            key={focus.i + '-' + finished}
            kind={focus.order.kind}
            firing={active.length > 0}
            finished={finished}
          />
          {closed ? (
            <div className="kiln-summary" role="status">
              <strong>
                {s.earned} coins · Best possible {s.target}
              </strong>
              <p>{s.tip || 'Perfect schedule. You earned every possible coin.'}</p>
            </div>
          ) : (
            <div className="kiln-focus" aria-live="polite">
              <strong>
                {finished && <Sparkles size={18} />}
                {name(focus)} <em>+{focus.order.reward}</em>
              </strong>
              <span>{orderDetail()}</span>
              <div className="kiln-ovens">
                {s.ovens.map((_, i) => {
                  const job = active.find((row) => row.job?.oven === i);
                  return (
                    <span key={i}>
                      <Flame size={14} /> Kiln {i + 1} ·{' '}
                      {job ? name(job) + ' (' + job.left + ' left)' : busy ? 'Idle' : 'Ready'}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
          {closed ? (
            <button className="commit" onClick={() => decide('next')}>
              {run.round === 2 ? 'See results' : 'Open next day'}
            </button>
          ) : (
            <>
              <div className="kiln-buttons">
                <button className="wait" disabled={busy} onClick={() => decide('wait')}>
                  <Timer size={16} />
                  Wait 1 turn
                </button>
                <button className="commit" disabled={!preview} onClick={() => decide(focus.i)}>
                  <Flame size={17} />
                  {busy
                    ? active.length
                      ? 'Firing…'
                      : 'Waiting…'
                    : preview
                      ? 'Fire ' + name(focus).toLowerCase()
                      : 'Fire'}
                </button>
              </div>
              <div className="kiln-next">
                {changes.length ? (
                  <>
                    <b>{now === s.end ? 'At closing' : 'Turn ' + (now + 1) + (preview ? ' if fired' : '')}</b>{' '}
                    {changes.join(' / ')}
                  </>
                ) : busy ? (
                  'Turn in progress'
                ) : (
                  'No orders open or close next turn'
                )}
              </div>
            </>
          )}
        </div>
        <Schedule
          key={run.round}
          rows={rows}
          turn={closed ? 0 : now}
          end={s.end}
          selected={selected}
          locked={busy || closed}
          choose={inspect}
        />
      </div>
    </div>
  );
}
