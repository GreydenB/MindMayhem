import { ResultCard } from './ResultCard';
import { useState, useRef, useEffect, type ComponentType } from 'react';
import { ArrowLeft, ChevronRight, Share2, VolumeX, Volume2, BookOpen } from 'lucide-react';
import type { GameProps } from '../types/game';
import type { Replay, PlayEvent } from '../play/engine';
import type { Day, Entry } from '../play/daily';
import { CATEGORY_MAP, GAME_MAP } from '../engine/categories';
import { Portal } from './Portal';
import { Landscape } from './Landscape';
import { GameTutorial } from './GameTutorial';
import { hasSeenTutorial } from '../engine/storage';
import './Daily.css';

type Props = {
  username: string | null;
  back: () => void;
  signIn: (name: string) => Promise<void>;
  sound: boolean;
  toggleSound: () => void;
  games: Record<string, ComponentType<GameProps>>;
  gameTiers: Record<string, number>;
};
type Active = { id: string; challenge: Replay; flush: (finish: boolean) => Promise<void> };
async function api(path: string, data?: object) {
  const res = await fetch(
    '/api/daily' + path,
    data
      ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
      : { cache: 'no-store' },
  );
  if (!res.ok) {
    const issue = await res.json().catch(() => null);
    throw Error(issue?.error ?? 'Reconnect to resume the challenge.');
  }
  return res.json();
}
function time(left: number) {
  return [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}
export function Daily({ username, back, signIn, games, gameTiers, sound, toggleSound }: Props) {
  const [day, setDay] = useState<Day>(),
    [selected, select] = useState<string>(),
    [active, play] = useState<Active>();
  const [name, edit] = useState(''),
    [error, fail] = useState(''),
    [busy, setBusy] = useState(false),
    [shared, share] = useState('');
  const [left, tick] = useState(0);
  const [showTutorial, setShowTutorial] = useState(false);
  const lock = useRef(false);
  async function guard(fn: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    fail('');
    try {
      await fn();
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Reconnect to try again.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function load() {
    const data: Day = await api(username ? '?username=' + encodeURIComponent(username) : '');
    setDay(data);
    setShowTutorial(false);
    tick(Math.ceil((data.reset - data.now) / 1000));
    select(undefined);
    share('');
  }
  useEffect(() => {
    let mounted = true;
    void api(username ? '?username=' + encodeURIComponent(username) : '')
      .then((data: Day) => {
        if (mounted) {
          setDay(data);
          tick(Math.ceil((data.reset - data.now) / 1000));
        }
      })
      .catch((e) => {
        if (mounted) fail(e.message);
      });
    return () => {
      mounted = false;
    };
  }, [username]);
  useEffect(() => {
    if (!day) return;
    const end = performance.now() + day.reset - day.now;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((end - performance.now()) / 1000));
      tick(remaining);
      if (!remaining) {
        clearInterval(timer);
        play(undefined);
        void guard(load);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [day]);
  function begin(slot: Entry) {
    void guard(async () => {
      const base = { username, date: day!.date, game: slot.id };
      const key = ['forethought.daily', username, base.date, slot.id].join('.');
      let cached: string | null = null;
      try {
        cached = localStorage.getItem(key);
      } catch {
        /* Private browsing may disable storage. */
      }
      if (cached && slot.started) {
        try {
          await api('', { ...base, action: 'save', events: JSON.parse(cached) });
        } catch {
          /* An older device's save can conflict with a newer server checkpoint. */
        }
      }
      const start = await api('', { ...base, action: 'start' });
      if (start.result) {
        localStorage.removeItem(key);
        await load();
        return;
      }
      const events: PlayEvent[] = start.events.slice();
      let delay: number | undefined,
        queue = Promise.resolve(),
        saved = events.length;
      const flush = (finish: boolean) => {
        clearTimeout(delay);
        const sync = async () => {
          if (!finish && saved === events.length) return;
          const count = events.length;
          const data = await api('', { ...base, events, action: finish ? 'finish' : 'save' });
          fail('');
          saved = count;
          if (data.result) localStorage.removeItem(key);
          if (finish && !data.result) throw Error('Waiting for the official clock. Resume to finish.');
        };
        queue = queue.catch(() => {}).then(sync);
        return queue;
      };
      const onAction = (event: PlayEvent) => {
        events.push(event);
        try {
          localStorage.setItem(key, JSON.stringify(events));
        } catch {
          /* Server checkpoint remains available. */
        }
        if (delay === undefined)
          delay = window.setTimeout(() => {
            delay = undefined;
            void flush(false).catch(() => fail('Sync interrupted. Keep this tab open.'));
          }, 175);
      };
      play({ id: slot.id, challenge: { ...start, onAction }, flush });
      window.scrollTo(0, 0);
    });
  }
  function leave(finish: boolean) {
    if (!active) return;
    const task = active.flush(finish);
    play(undefined);
    select(undefined);
    void guard(async () => {
      await task;
      await load();
    });
  }
  function sendCard() {
    if (!day) return;
    const text = [
      'Forethought · The Daily Five',
      day.date + ' · v' + day.version,
      ...day.slots.map((s) => CATEGORY_MAP[s.category].name + '  ' + s.outcome?.points + '/100'),
      total + '/500 · ' + day.streak + ' day streak',
      location.origin + '/?daily',
    ].join('\n');
    if (navigator.share) void navigator.share({ text }).catch(() => share(text));
    else if (navigator.clipboard)
      void navigator.clipboard
        .writeText(text)
        .then(() => share('Result copied'))
        .catch(() => share(text));
    else share(text);
  }
  const total = day?.slots.reduce((sum, s) => sum + (s.outcome?.points ?? 0), 0) ?? 0;
  const done = day?.slots.filter((s) => s.outcome).length ?? 0;
  const slot = day?.slots.find((s) => s.id === (active?.id ?? selected));
  if (active && slot) {
    const Game = games[slot.id];
    return (
      <div className={'theater-page playing game-' + slot.id}>
        <Landscape game={slot.id} />
        <header className="play-header">
          <button className="back-link" aria-label="Save and return" onClick={() => leave(false)}>
            <ArrowLeft />
            <span>Daily Five</span>
          </button>
          <div className="play-title">
            <strong>{GAME_MAP[slot.id].title}</strong>
            <span>Daily Five · Tier {slot.level}</span>
          </div>
          <div className="play-options">
            <button aria-label="Toggle sound" onClick={toggleSound}>
              {sound ? <Volume2 /> : <VolumeX />}
            </button>
          </div>
        </header>
        {error && <div role="alert">{error}</div>}
        <main className="shell-wrap">
          <Game
            key={slot.id}
            initialTier={slot.level}
            challenge={active.challenge}
            onExit={() => leave(false)}
            onFinish={() => leave(true)}
          />
        </main>
      </div>
    );
  }
  const game = slot && GAME_MAP[slot.id];
  if (slot && game && showTutorial) {
    return (
      <GameTutorial
        game={game}
        Component={games[slot.id]}
        username={username}
        tier={slot.level}
        soundEnabled={sound}
        onToggleSound={toggleSound}
        daily={{ started: slot.started, personalTier: gameTiers[game.id] ?? 1 }}
        onBackToRules={() => setShowTutorial(false)}
        onPlay={() => {
          setShowTutorial(false);
          begin(slot);
        }}
      />
    );
  }
  const seen = game && hasSeenTutorial(username, game.id);
  return (
    <main className="five">
      <header>
        <button className="back-link" onClick={selected ? () => select(undefined) : back}>
          <ArrowLeft />
          {selected ? 'Daily Five' : 'Games'}
        </button>
        {day && (
          <span>
            Resets at{' '}
            {new Date(day.reset).toLocaleTimeString([], {
              hour: 'numeric',
              minute: '2-digit',
              timeZoneName: 'short',
            })}{' '}
            · <b>{time(left)}</b>
          </span>
        )}
      </header>
      {error && (
        <p role="alert">
          {error}{' '}
          <button className="btn btn-secondary" onClick={() => guard(load)}>
            Refresh
          </button>
        </p>
      )}
      {busy && <p role="status">Syncing…</p>}
      {!day && !error && <p>Opening the daily games…</p>}
      {day && slot && game ? (
        <section className="daily-guide">
          <Portal game={game.id} tier={gameTiers[game.id] ?? 1} />
          <small>
            {CATEGORY_MAP[slot.category].name} · Daily Tier {slot.level} · {game.durationLabel}
          </small>
          <h1>{game.title}</h1>
          <ol>
            {game.howToPlay.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p>{game.controls}</p>
          <p>One official attempt. Timers keep running if you leave.</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              className="btn btn-primary"
              disabled={busy}
              onClick={() => slot.started || seen ? begin(slot) : setShowTutorial(true)}
            >
              {slot.started ? 'Resume attempt' : seen ? 'Start official attempt' : 'Start Tutorial'}
            </button>
            {(seen || slot.started) && (
              <button className="btn btn-secondary" disabled={busy} onClick={() => setShowTutorial(true)}>
                <BookOpen size={15} /> Replay Tutorial
              </button>
            )}
          </div>
        </section>
      ) : (
        day && (
          <>
            <section className="day-heading">
              <div>
                <small>
                  {new Date(day.date).toLocaleDateString([], {
                    timeZone: 'UTC',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}{' '}
                  · {day.streak} day streak
                </small>
                <h1>The Daily Five</h1>
              </div>
              <div>
                <strong>{total} / 500</strong>
                <p>{done} of 5 complete</p>
              </div>
            </section>
            {!username && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void guard(() => signIn(name));
                }}
              >
                <label htmlFor="daily-user">Use your Forethought username to save official results</label>
                <input
                  id="daily-user"
                  placeholder="Username"
                  value={name}
                  onChange={(e) => edit(e.target.value)}
                  required
                  maxLength={24}
                />
                <button disabled={busy} className="btn btn-primary">
                  Continue
                </button>
              </form>
            )}
            <p>Five categories each day. One attempt per game, in any order. Training scores stay separate.</p>
            <div className="daily-slots">
              {day.slots.map((item) => {
                const cat = CATEGORY_MAP[item.category],
                  outcome = item.outcome;
                return (
                  <button
                    key={item.id}
                    disabled={!username || !!outcome || busy}
                    aria-description={`Your tier ${gameTiers[item.id] ?? 1}`}
                    onClick={() => select(item.id)}
                  >
                    <Portal game={item.id} tier={gameTiers[item.id] ?? 1} />
                    <div>
                      <small style={{ color: cat.color }}>
                        {cat.name} · Daily Tier {item.level}
                      </small>
                      <strong>{GAME_MAP[item.id].title}</strong>
                      {outcome && (
                        <span>
                          {outcome.raw} points · {Math.round(outcome.accuracy * 100)}% accuracy
                        </span>
                      )}
                    </div>
                    <b>
                      {outcome ? outcome.points + ' / 100' : item.started ? 'Resume' : 'Play'}
                      {!outcome && <ChevronRight />}
                    </b>
                  </button>
                );
              })}
            </div>
            {done === 5 && (
              <>
                <ResultCard day={day} total={total} />
                <button className="btn btn-primary" onClick={sendCard}>
                  <Share2 size={18} /> Share result
                </button>
                <p className="shared" role="status">
                  {shared}
                </p>
              </>
            )}
            <details>
              <summary>Scoring &amp; today’s standings</summary>
              <p>
                Each game is worth 100. Your share of the target score counts for 70 points. The last 30 also
                depend on accuracy. Edition {day.version}.
              </p>
              {day.slots.map((s) => (
                <div className="daily-line" key={s.id}>
                  <span>{GAME_MAP[s.id].title}</span>Target {s.target}
                </div>
              ))}
              <h2>Top finishers</h2>
              {!day.leaders.length && <p>Complete all five to join today’s standings.</p>}
              {day.leaders.map((l) => (
                <div className="daily-line" key={l.username}>
                  <span>{l.username}</span>
                  {l.total} / 500
                </div>
              ))}
            </details>
          </>
        )
      )}
    </main>
  );
}
