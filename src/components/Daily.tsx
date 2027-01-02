import { sessionFetch, type Authenticate } from '../engine/account';
import { appName } from '../brand';
import { AccountDialog, Friends } from './Accounts';
import { Avatar } from './Emblem';
import { GlobalResult } from './GlobalResult';
import { ResultCard } from './ResultCard';
import { useState, useRef, useEffect, type ComponentType } from 'react';
import { ArrowLeft, ChevronRight, Share2, VolumeX, Volume2, BookOpen } from 'lucide-react';
import { guestAttempt, withGuestProgress } from './guestDaily';
import type { GameProps, GameSessionOutput, UserProgress } from '../types/game';
import type { Replay, PlayEvent } from '../play/engine';
import { hasDailyProgression, dailyZone, editionKey, type Day, type Entry } from '../play/daily';
import { CATEGORY_MAP, GAME_MAP } from '../engine/categories';
import { formatAccuracy } from '../engine/scoring';
import { Portal } from './Portal';
import { Landscape } from './Landscape';
import { GameTutorial } from './GameTutorial';
import { hasSeenTutorial } from '../engine/storage';
import './Daily.css';

type Props = {
  progress: UserProgress;
  back: () => void;
  signIn: Authenticate;
  saveAvatar: (avatar: UserProgress['avatar']) => Promise<void>;
  syncError: string | null;
  sound: boolean;
  toggleSound: () => void;
  games: Record<string, ComponentType<GameProps>>;
};
type Active = { id: string; challenge: Replay; flush: (result?: GameSessionOutput) => Promise<void> };
class Conflict extends Error {}
class Reset extends Error {}
async function api(path: string, data?: object, keepalive = false) {
  const res = await sessionFetch(
    '/api/daily' + path,
    data
      ? {
          method: 'POST',
          keepalive,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        }
      : { cache: 'no-store' },
  );
  if (!res.ok) {
    const issue = await res.json().catch(() => null);
    if (issue?.reset) throw new Reset(issue.error);
    if (res.status === 409) throw new Conflict(issue?.error);
    throw Error(issue?.error ?? 'Reconnect to resume the challenge.');
  }
  return res.json();
}
function time(left: number) {
  return [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}
export function Daily({ progress, back, signIn, saveAvatar, syncError, games, sound, toggleSound }: Props) {
  const { username, avatar } = progress;
  const [day, setDay] = useState<Day>(),
    [selected, select] = useState<string>(),
    [active, play] = useState<Active>();
  const [account, openAccount] = useState(false),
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
      if (e instanceof Reset) {
        play(undefined);
        await load().catch(() => fail('Reconnect to refresh today’s games.'));
      } else fail(e instanceof Error ? e.message : 'Reconnect to try again.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function load() {
    const data: Day = await api(username ? '?username=' + encodeURIComponent(username) : '');
    setDay(username ? data : withGuestProgress(data));
    setShowTutorial(false);
    tick(Math.ceil((data.reset - data.now) / 1000));
    select(undefined);
    share('');
  }
  useEffect(() => {
    setDay(undefined);
    select(undefined);
    let mounted = true;
    void api(username ? '?username=' + encodeURIComponent(username) : '')
      .then((data: Day) => {
        if (mounted) {
          setDay(username ? data : withGuestProgress(data));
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
    const end = Date.now() + day.reset - day.now;
    const check = () => {
      const remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      tick(remaining);
      if (!remaining && !lock.current) {
        clearInterval(timer);
        setDay(undefined);
        play(undefined);
        select(undefined);
        setShowTutorial(false);
        void guard(load);
      }
    };
    const timer = setInterval(check, 500);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [day]);

  function begin(slot: Entry) {
    void guard(async () => {
      if (!username) {
        const attempt = guestAttempt(slot);
        if (!attempt) return load();
        play(attempt);
        window.scrollTo(0, 0);
        return;
      }
      const base = { username, date: day!.date, game: slot.id };
      const key = ['forethought.daily', username, editionKey(base.date), slot.id, slot.version].join('.');
      const cache = (value?: object) => {
        try {
          if (value) localStorage.setItem(key, JSON.stringify(value));
          else localStorage.removeItem(key);
        } catch {
          /* The server checkpoint still works without browser storage. */
        }
      };
      if (slot.started) {
        // Retry a final batch lost during navigation before requesting a new
        // clock. The server checks the session and the entire saved prefix.
        let pending;
        try {
          pending = JSON.parse(localStorage.getItem(key) ?? 'null');
        } catch {
          /* unavailable */
        }
        if (pending) {
          try {
            await api('', {
              ...base,
              session: pending.session,
              challenge: pending.challenge,
              events: pending.events,
              elapsed: pending.elapsed,
              action: pending.finish ? 'finish' : 'pause',
            });
          } catch (e) {
            if (!(e instanceof Conflict)) throw e;
          }
        }
      }
      const start = await api('', { ...base, action: 'start' });
      cache();
      if (start.result) {
        await load();
        return;
      }
      const events: PlayEvent[] = start.events.slice();
      const origin = performance.now() - start.elapsed;
      let challenge = start.challenge;
      let queue = Promise.resolve(),
        delay: number | undefined,
        closed = false;
      function batch(finish: boolean) {
        return {
          events,
          session: start.session,
          challenge,
          elapsed: Math.max(events.at(-1)?.[0] ?? 0, Math.floor(performance.now() - origin)),
          finish,
        };
      }
      const flush = (action: 'finish' | 'pause' | 'save') => {
        clearTimeout(delay);
        delay = undefined;
        // Capture both time and inputs now, before waiting for in-flight saves.
        const point = batch(action === 'finish');
        const count = events.length;
        if (action !== 'save') {
          closed = true;
          cache(point);
        }
        const sync = async () => {
          const data = await api(
            '',
            {
              ...base,
              action,
              session: point.session,
              challenge,
              elapsed: action === 'save' ? events[count - 1][0] : point.elapsed,
              events: events.slice(0, count),
            },
            action !== 'save' && document.hidden,
          );
          if (data.challenge) challenge = data.challenge;
          if (action === 'finish' && !data.result) throw Error('Your last move is saved. Resume to finish.');
          if (action !== 'save' || (!closed && events.length === count)) cache();
          fail('');
        };
        queue = queue.catch(() => {}).then(sync);
        return queue;
      };
      const onAction = (event: PlayEvent, newRound?: boolean) => {
        if (closed) return;
        events.push(event);
        cache(batch(false));
        if (newRound) void flush('save').catch(() => fail('Sync interrupted. Keep this tab open.'));
        else if (delay === undefined)
          delay = window.setTimeout(() => {
            void flush('save').catch(() => fail('Sync interrupted. Keep this tab open.'));
          }, 175);
      };
      play({
        id: slot.id,
        challenge: { ...start, onAction },
        flush: (result) => flush(result ? 'finish' : 'pause'),
      });
      window.scrollTo(0, 0);
    });
  }
  function leave(result?: GameSessionOutput) {
    if (!active || lock.current) return;
    const task = active.flush(result);
    play(undefined);
    select(undefined);
    void guard(async () => {
      await task;
      await load();
    });
  }
  useEffect(() => {
    if (!active) return;
    const pause = () => leave();
    const visibility = () => {
      if (document.hidden) pause();
    };
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', pause);
    visibility();
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', pause);
    };
  }, [active]);
  function sendCard() {
    if (!day) return;
    const text = [
      appName + ' · The Daily Five',
      day.date + ' · v' + day.version + (username ? '' : ' · Guest'),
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
          <button className="back-link" aria-label="Save and return" onClick={() => leave()}>
            <ArrowLeft />
            <span>Daily Five</span>
          </button>
          <div className="play-title">
            <strong>{GAME_MAP[slot.id].title}</strong>
            <span>Daily Five</span>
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
            gameId={active.id}
            challenge={active.challenge}
            onExit={() => leave()}
            onFinish={leave}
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
        daily={{ started: slot.started, rulesVersion: Number(slot.version.split('.')[0]) }}
        onBackToRules={() => setShowTutorial(false)}
        onPlay={() => {
          setShowTutorial(false);
          begin(slot);
        }}
      />
    );
  }
  const seen = game && (slot?.started || hasSeenTutorial(progress, game.id));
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
            {new Date(day.reset).toLocaleTimeString('en-US', {
              timeZone: dailyZone,
              hour: 'numeric',
              minute: '2-digit',
              timeZoneName: 'short',
            })}{' '}
            · <b>{time(left)}</b>
          </span>
        )}
      </header>
      {syncError && <p role="alert">{syncError}</p>}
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
          <Portal game={game.id} />
          <small>
            {CATEGORY_MAP[slot.category].name} · {game.durationLabel}
          </small>
          <h1>{game.title}</h1>
          <h2>How to play</h2>
          <ol>
            {game.howToPlay.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p>{game.controls}</p>
          <p>
            {username ? 'One official attempt.' : 'Guest results stay on this device.'} Leaving pauses the
            game and saves your progress until the daily reset.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              className="btn btn-primary"
              disabled={busy}
              onClick={() => (seen ? begin(slot) : setShowTutorial(true))}
            >
              {slot.started
                ? 'Resume attempt'
                : !seen
                  ? 'Start Tutorial'
                  : username
                    ? 'Start official attempt'
                    : 'Start guest attempt'}
            </button>
            {seen && (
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
            <p className="daily-difficulty">
              {day.slots.every(hasDailyProgression)
                ? 'Each game starts easy and gets harder as you play. Everyone gets the same challenges.'
                : 'Everyone gets the same games at the same difficulty.'}
            </p>
            <div className="daily-account">
              {username ? (
                <>
                  <span><Avatar id={avatar} />Playing as <strong>@{username}</strong></span>
                  <Friends username={username} avatar={avatar} onChange={() => {
                    setDay({ ...day, leaders: [] });
                    void guard(load);
                  }} />
                </>
              ) : (
                <>
                  <span>Play as a guest or sign in for official scores and friends.</span>
                  <button className="btn btn-primary btn-sm" onClick={() => openAccount(true)}>Sign in</button>
                  {account && <AccountDialog avatar={avatar} saveAvatar={saveAvatar} signIn={signIn} close={() => openAccount(false)} />}
                </>
              )}
            </div>
            {done === 5 && day.comparison && <GlobalResult stats={day.comparison} total={total} />}
            {username && done === 5 && !day.comparison && <p>Global comparison appears after at least 25 players finish.</p>}
            {done < 5 && <p>Play in any order until reset. Your training progress stays separate.</p>}
            <div className="daily-slots">
              {day.slots.map((item) => {
                const cat = CATEGORY_MAP[item.category],
                  outcome = item.outcome;
                return (
                  <button
                    key={item.id}
                    disabled={!!outcome || busy}
                    onClick={() => select(item.id)}
                  >
                    <Portal game={item.id} />
                    <div>
                      <small style={{ color: cat.color }}>
                        {cat.name} · {GAME_MAP[item.id].durationLabel}
                      </small>
                      <strong>{GAME_MAP[item.id].title}</strong>
                      {outcome && (
                        <span>
                          {outcome.raw} points · {formatAccuracy(outcome.accuracy)} {item.id === 'steam-and-pour' ? 'uptime' : 'accuracy'}
                          {outcome.answers && outcome.answers.attempts > 0 && (
                            <> · {outcome.answers.correct} of {outcome.answers.attempts} correct</>
                          )}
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
            {username && (
              <section className="daily-standings">
                <div className="standing-heading">
                  <h2>Friends leaderboard</h2>
                  <button className="btn btn-secondary btn-sm" disabled={busy} onClick={() => guard(load)}>Refresh</button>
                </div>
                <p>Today’s completed sets · You and your friends</p>
                {!day.leaders.length && <p>Finish all five games to post a score.</p>}
                {day.leaders.map(l => (
                  <div className="daily-line" data-current={username === l.username} key={l.username}>
                    <b>#{day.leaders.findIndex(row => row.total === l.total) + 1}</b>
                    <span><Avatar id={l.avatar} />@{l.username}{username === l.username && ' (You)'}</span>
                    <strong>{l.total} / 500</strong>
                  </div>
                ))}
              </section>
            )}
            <details>
              <summary>How scoring works</summary>
              <p>
                Divide your points by the target, up to 100%. Multiply that share by 70 plus 30 times your
                accuracy. We round the final score to the nearest point. Edition {day.version}.
              </p>
              {day.slots.map((s) => (
                <div className="daily-line" key={s.id}>
                  <span>{GAME_MAP[s.id].title}</span>Target {s.target}
                </div>
              ))}
            </details>
          </>
        )
      )}
    </main>
  );
}
