import { useEffect, useRef, useState } from 'react';
import { sessionFetch } from '../engine/account';
import {
  Apple,
  BatteryCharging,
  BookOpen,
  Compass,
  Fish,
  Footprints,
  Heart,
  Map,
  Sailboat,
  TentTree,
  Trees,
  Logs,
  Moon,
} from 'lucide-react';
import type { GameProps } from '../types/game';
import { masteryTier } from '../engine/tiers';
import { Atlas } from './art/Atlas';
import {
  climate,
  complete,
  conditions,
  dawn,
  dayMs,
  encounter,
  expeditionScore,
  journalPage,
  move,
  options,
  practiceJournal,
  position,
  resources,
  routeFor,
  territory,
  weather,
  type Journal,
} from './journal';
import './strategy.css';

const icons = [Compass, Map, Fish, Trees, Moon, TentTree, Sailboat, Footprints];
const gauges = [Apple, BatteryCharging, Logs, Heart];
type Page = {
  journal: Journal | null;
  canStart: boolean;
  awarded?: boolean;
  resetIn?: number;
  today: number;
  tier?: number;
};
async function guestJournal(action: string, rev: number) {
  const key = 'forethought.expedition.journal';
  const legacy = 'forethought.expedition.guest';
  const guest = localStorage.getItem(legacy);
  if (!localStorage.getItem(key) && guest && /^[a-f0-9]{32}$/.test(guest)) {
    const response = await fetch('/api/expedition', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guest, action: 'read' }),
    });
    if (!response.ok) throw Error();
    const { journal } = await response.json();
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(journal));
    localStorage.removeItem(legacy);
  }
  const old = JSON.parse(localStorage.getItem(key) ?? 'null');
  const page = journalPage(old, action, rev, Date.now());
  if (!page) return new Response(null, { status: 409 });
  if (page.journal) localStorage.setItem(key, JSON.stringify(page.journal));
  return Response.json(page);
}

export function Expedition({ demo, practice, player, initialTier, onFinish, onExit }: GameProps) {
  const [page, setPage] = useState<Page | undefined>(() => {
    if (demo)
      return {
        journal: demo.events.reduce((state, [, input]) => move(state, input), practiceJournal(demo.seed)),
        canStart: false,
        today: 0,
      };
    if (practice) return { journal: practiceJournal(), canStart: false, today: 0 };
  });
  const [pick, setPick] = useState(demo ? 'explore' : '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [open, show] = useState(false);
  const sending = useRef(false);
  const s = page?.journal;

  async function request(action: string) {
    if (demo || practice || sending.current) return;
    sending.current = true;
    setBusy(true);
    setMessage('');
    try {
      const send = (action: string) => !player ? guestJournal(action, s?.rev ?? 0) :
        sessionFetch('/api/expedition', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: player, action, rev: s?.rev ?? 0 }),
        });
      let result = await send(action);
      if (result.status === 409) {
        setMessage('The journal changed. Check the latest entry before continuing.');
        result = await send('read');
      }
      if (!result.ok) throw Error();
      const data: Page = await result.json();
      if (data.journal?.rev !== s?.rev) setPick('');
      setPage(data);
      if (data.awarded && data.journal) onFinish(expeditionScore(data.journal, initialTier));
    } catch {
      setMessage('Couldn’t sync. Reopen the journal to check the last saved entry.');
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    if (!demo && !practice) void request('read');
  }, [demo, practice, player]);
  useEffect(() => {
    if (practice || demo || !page) return;
    const check = () => {
      if (!document.hidden) void request('read');
    };
    const timer = window.setTimeout(check, (page.resetIn ?? dayMs) + 500);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [page, practice, demo]);

  function apply(action: string) {
    if (!practice || !s) return void request(action);
    if (action === 'claim') return onFinish(expeditionScore(s, initialTier));
    const journal = action === 'next' ? dawn(s, s.start + s.day) : move(s, action);
    setPick('');
    setPage({ journal, canStart: false, today: journal.day - 1 });
  }
  const sync = message && (
    <div className="insight" role="alert">
      {message}{' '}
      <button disabled={busy} onClick={() => request('read')}>
        Refresh
      </button>
    </div>
  );
  if (!s)
    return (
      <div className="strategy-game expedition">
        <Atlas progress={0} camps={0} sail={false} />
        <h2>The Glasswater Journal</h2>
        {sync ||
          (page ? (
            <>
              <p>
                Depart for seven UTC days. Crews leaving today at the same difficulty share the same
                route and weather. A new journal opens only after this journey ends.
              </p>
              <small>{player ? 'Saved to ' + player : 'Guest journal · Return in this browser'}</small>
              <button className="commit" disabled={busy} onClick={() => apply('start')}>
                Begin seven-day expedition
              </button>
            </>
          ) : (
            <p>Opening journal…</p>
          ))}
      </div>
    );

  const { days, goal, markers, ridges } = routeFor(s);
  const w = climate(s);
  const { leg, rough, progress } = position(s);
  const choices = options(s),
    op = choices.find((o) => o.id === pick && !o.disabled);
  const opportunity = choices.at(-1)!;
  const result = expeditionScore(s, initialTier);
  return (
    <div className="strategy-game expedition">
      <header>
        <span>
          Day {s.day}/{days}
        </span>
        <b>{territory[leg]}</b>
        <span>
          {s.distance}/{goal} leagues
        </span>
      </header>
      <Atlas progress={progress} camps={s.camps} sail={s.canoe} />
      <div className="supplies">
        {resources.map((key, i) => {
          const Icon = gauges[i];
          return (
            <span key={key}>
              <Icon size={16} />
              {key}
              <b>{s[key]}</b>
            </span>
          );
        })}
      </div>
      {sync}
      {complete(s) ? (
        <>
          <div className="insight">
            <strong>
              {result.score} points · {result.summary}
            </strong>
            {!s.practice && (
              <p>
                {s.claimed
                  ? 'Next expedition · Tier ' + page?.tier
                  : s.distance === goal
                    ? 'Next expedition · Tier ' + masteryTier((s.tier ?? 1) + 1)
                    : 'You stay at Tier ' + masteryTier(s.tier)}
              </p>
            )}
            <p>
              {s.distance * 25} for travel · {s.distance === goal ? 400 : 0} for Aster Vale ·{' '}
              {s.discoveries.length * 55} for discoveries · {result.metrics![2].value} for condition and
              stores
            </p>
          </div>
          {!s.claimed ? (
            <button className="commit" disabled={busy} onClick={() => apply('claim')}>
              Close journal &amp; see results
            </button>
          ) : page?.canStart ? (
            <button className="commit" disabled={busy} onClick={() => apply('start')}>
              Start a new seven-day journey
            </button>
          ) : (
            <p>Journal sealed. The next expedition opens at midnight UTC.</p>
          )}
        </>
      ) : (
        <>
          <p className="climate">
            <b>{weather[w]}</b> · {conditions[w]} {rough ? 'Rocky ridge.' : 'River route.'}
            {s.day < days && (
              <small>
                {' '}
                Tomorrow · {weather[climate(s, s.day + 1)]} · {encounter(s, s.day + 1).label}
              </small>
            )}
          </p>
          {s.actions ? (
            <>
              {!opportunity.done && (
                <button
                  className="offer"
                  aria-pressed={op?.id === 'opportunity'}
                  disabled={busy || opportunity.disabled}
                  onClick={() => setPick('opportunity')}
                >
                  Today only · {opportunity.label} {opportunity.need ? ' · Need ' + opportunity.need : ''}
                </button>
              )}
              <div className="moves">
                {choices.slice(0, -1).map((o, i) => {
                  const Icon = icons[i];
                  return (
                    <button
                      key={o.id}
                      disabled={busy || o.disabled}
                      data-move={o.id}
                      aria-pressed={o.id === op?.id}
                      onClick={() => setPick(o.id)}
                    >
                      <Icon size={19} />
                      {o.label}
                      {o.disabled && (
                        <small>{o.done ? 'Complete' : o.need ? 'Need ' + o.need : 'Full'}</small>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="preview">
                {op ? (
                  <>
                    {op.note} · {op.distance ? '+' + op.distance + ' leagues · ' : ''}
                    {op.delta.map((v, i) =>
                      v ? (
                        <b key={i} data-cost={v < 0}>
                          {v > 0 ? '+' : ''}
                          {v} {resources[i]}{' '}
                        </b>
                      ) : null,
                    )}
                  </>
                ) : (
                  <span>Choose an action to see its effects.</span>
                )}
              </div>
              <button disabled={busy || !op} className="commit" onClick={() => op && apply(op.id)}>
                {busy
                  ? 'Saving…'
                  : (op ? op.label + ' · ' : '') +
                    s.actions +
                    ' action' +
                    (s.actions === 1 ? '' : 's') +
                    ' left'}
              </button>
            </>
          ) : (
            <>
              <p>
                {practice
                  ? 'The party settles down for the night.'
                  : 'Saved. Three new actions at midnight UTC.'}
              </p>
              <button className="commit" onClick={() => (practice ? apply('next') : onExit())}>
                {practice ? 'Sleep until day ' + (s.day + 1) : 'Back to rules'}
              </button>
            </>
          )}
        </>
      )}
      <div className="entry" role="status">
        {s.log.at(-1)}
      </div>
      <button className="journal-toggle" aria-expanded={open} onClick={() => show(!open)}>
        <BookOpen size={16} /> Journal · {s.discoveries.length} find{s.discoveries.length === 1 ? '' : 's'} ·{' '}
        {s.camps} camp{s.camps === 1 ? '' : 's'}
      </button>
      {open && (
        <div className="journal">
          <b>
            {s.seed}
            {s.canoe ? ' · Sail' : ''}
            {s.boots ? ' · Boots' : ''}
          </b>
          <p>
            25 points per league, 400 for the city, 55 per survey. Stores cap at 12 each. Food and wood earn 5
            each, energy and morale 10 each. Below 3 morale, travel slows. Each day brings a one-time
            opportunity. It also costs one action.
          </p>
          <p>
            Ridges start at {ridges.map((i) => markers[i]).join(', ')} leagues. Each dawn costs one food and
            restores one energy plus two per camp. Going hungry costs two morale.
          </p>
          <ol className="travel-plan">
            {markers.slice(0, -1).map((start, i) => (
              <li key={start} aria-current={leg === i ? 'step' : undefined}>
                {territory[i]} · {start}–{markers[i + 1]} · {ridges.includes(i) ? 'Ridge' : 'River'}
              </li>
            ))}
          </ol>
          {[...s.log].reverse().map((item, i) => (
            <p key={i}>{item}</p>
          ))}
        </div>
      )}
    </div>
  );
}
