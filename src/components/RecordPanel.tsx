import { useRef, useState, useEffect } from 'react';
import { Check, ChevronRight, SlidersHorizontal, X, TrendingUp } from 'lucide-react';
import { categoriesOf, CATEGORIES, CATEGORY_MAP, GAMES, GAME_MAP } from '../engine/categories';
import { change, DAY, utcDay } from '../engine/scoring';
import { Emblem } from './Emblem';
import { Portal } from './Portal';
import { RadarChart } from './RadarChart';
import type {
  CognitiveCategory as Category,
  FcrProfile,
  GameMeta,
  PlayRecord,
  UserProgress,
} from '../types/game';
import './RecordPanel.css';

type Personal = {
  profile: FcrProfile;
  gameTiers: Record<string, number>;
  onSelectGame: (g: GameMeta) => void;
  day: number;
};
export function Settings({
  initial,
  untimed,
  save,
  close,
}: {
  initial: Category[];
  untimed: boolean;
  save: (ids: Category[], untimed: boolean) => Promise<void>;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [chosen, set] = useState(initial);
  const [selfPaced, setSelfPaced] = useState(untimed);
  const [error, fail] = useState('');
  const [busy, wait] = useState(false);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return (
    <dialog ref={dialog} className="preference-dialog" onCancel={close} aria-labelledby="settings-title">
      <div className="record-line">
        <span className="eyebrow-label">Settings</span>
        <button onClick={close} aria-label="Close settings">
          <X />
        </button>
      </div>
      <h2 id="settings-title">Training Preferences</h2>
      <label className="training-pace">
        <input type="checkbox" checked={selfPaced} onChange={(e) => setSelfPaced(e.target.checked)} />
        <span>
          <strong>Play without timers</strong>
          <span>Take your time. In round-based games, finish within the mistake limit to advance. Daily Five, Equilibrium, Power Grid and brief memory displays keep their timing.</span>
        </span>
      </label>
      <p>
        Choose one or more areas for Curated Training. Your next set of five games arrives at midnight UTC.
      </p>
      <div className="focus-options">
        <button aria-pressed={!chosen.length} onClick={() => set([])}>
          <Emblem name="all" />
          Balanced training {!chosen.length && <Check size={18} />}
        </button>
        {CATEGORIES.map((c) => {
          const on = chosen.includes(c.id);
          return (
            <button
              key={c.id}
              aria-pressed={on}
              onClick={() => set(on ? chosen.filter((x) => x !== c.id) : [...chosen, c.id])}
            >
              <Emblem name={c.id} color={c.color} />
              {c.name}
              {on && <Check size={18} />}
            </button>
          );
        })}
      </div>
      {error && <p role="alert">{error}</p>}
      <button
        className="btn btn-primary"
        disabled={busy}
        onClick={async () => {
          wait(true);
          try {
            await save(chosen, selfPaced);
            close();
          } catch (e) {
            fail((e as Error).message);
            wait(false);
          }
        }}
      >
        {busy ? 'Saving…' : 'Save preferences'}
      </button>
    </dialog>
  );
}

function Deltas({ profile, day, category }: { profile: FcrProfile; day: number; category?: Category }) {
  return (
    <span className="deltas">
      {[7, 30].map((n) => {
        const delta = change(profile, n, category, day);
        return (
          <span key={n} title={delta == null ? 'No score yet at the start of this period' : undefined}>
            <b data-sign={delta == null ? 'empty' : Math.sign(delta)}>
              {delta == null ? '—' : (delta > 0 ? '+' : '') + delta}
            </b>{' '}
            {n} days
          </span>
        );
      })}
    </span>
  );
}
function Dial({ score }: { score: number | null }) {
  return (
    <span className="score-dial">
      <svg viewBox="0 0 110 110" aria-hidden="true">
        <circle cx="55" cy="55" r="49" stroke="#fff2" />
        <circle
          cx="55"
          cy="55"
          r="49"
          stroke="currentColor"
          strokeDasharray={(score ?? 0) + ' 1000'}
          pathLength="1000"
          strokeLinecap="round"
          transform="rotate(-90 55 55)"
        />
      </svg>
      <strong>{score ?? '—'}</strong>
      <small>/ 1,000</small>
    </span>
  );
}

export function Today({
  profile,
  training,
  day,
  records,
  gameTiers,
  onSelectGame,
  progress,
  settings,
}: Personal & {
  training: UserProgress['training'];
  records: PlayRecord[];
  progress: () => void;
  settings: () => void;
}) {
  const ids = training?.day === day ? training.ids : [];
  const completed = new Set(records.filter((r) => utcDay(r.timestamp) === day).map((r) => r.gameId));
  const count = ids.filter((id) => completed.has(id)).length;
  return (
    <section className="personal-day">
      <button
        className="record-tile"
        onClick={progress}
        aria-label="Explore your Forethought Cognitive Record"
      >
        <Dial score={profile.overallFcr} />
        <span className="record-summary">
          <strong>
            Your FCR <ChevronRight size={17} />
          </strong>
          <small>Forethought Cognitive Record</small>
          {profile.overallFcr === null ? (
            <small>Finish a game to get started</small>
          ) : (
            <Deltas profile={profile} day={day} />
          )}
        </span>
        <RadarChart categories={profile.categories} compact />
      </button>
      <div className="training-strip">
        <div className="record-line">
          <h2>Curated Training</h2>
          <span className="training-count">{count} / 5 complete</span>
          <button className="settings-link" aria-label="Training Preferences" onClick={settings}>
            <SlidersHorizontal size={16} />
            <span>Preferences</span>
          </button>
        </div>
        <div className="training-games">
          {ids.map((id) => {
            const game = GAME_MAP[id],
              tier = gameTiers[id] ?? 1;
            if (!game) return null;
            const done = completed.has(id);
            return (
              <button
                key={id}
                data-done={done}
                onClick={() => onSelectGame(game)}
                aria-label={'Train with ' + game.title + ', Tier ' + tier + (done ? ', complete' : '')}
              >
                <Portal game={id} tier={tier} />
                <i>{done && <Check size={13} strokeWidth={3} />}</i>
                <span>{game.title}</span>
              </button>
            );
          })}
        </div>
        {!ids.length && <small>Connect to load your saved training games.</small>}
      </div>
    </section>
  );
}

const dateLabel = (day: number) =>
  new Date(day * DAY).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
function History({ profile, day, category }: { profile: FcrProfile; day: number; category?: Category }) {
  const [span, period] = useState(30);
  const [hover, focus] = useState<number | null>(null);
  const series = profile.history.flatMap((p) => {
    const value = category ? p.categories[category] : p.overall;
    return value == null ? [] : [{ day: p.day, value }];
  });
  const first = span ? day - span : Math.min(day - 1, series[0]?.day ?? day - 1);
  const baseline = series.filter((p) => p.day <= first).at(-1);
  const data = [...(baseline ? [{ ...baseline, day: first }] : []), ...series.filter((p) => p.day > first)];
  if (data.length && data.at(-1)!.day < day) data.push({ day, value: data.at(-1)!.value });
  const graph = useRef<SVGSVGElement>(null);
  const [width, resize] = useState(600);
  useEffect(() => {
    if (!graph.current) return;
    const observer = new ResizeObserver((entries) => resize(Math.max(1, entries[0].contentRect.width)));
    observer.observe(graph.current);
    return () => observer.disconnect();
  }, [data.length > 0]);
  const values = data.map((p) => p.value);
  const floor = Math.floor(Math.min(...values) / 50) * 50,
    ceiling = Math.ceil(Math.max(...values) / 50) * 50;
  const low = Math.max(0, Math.min(900, floor - 50));
  const high = Math.min(1000, Math.max(low + 100, ceiling + 50));
  const x = (d: number) => (width * (d - first)) / (day - first);
  const y = (v: number) => 158 - ((v - low) * 150) / (high - low);
  function inspect(e: React.PointerEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const d = first + ((e.clientX - r.left) / r.width) * (day - first);
    focus(data.reduce((best, p, i) => (Math.abs(d - p.day) < Math.abs(d - data[best].day) ? i : best), 0));
  }
  const path = data.map((p, i) => (i ? 'H' : 'M') + x(p.day) + (i ? 'V' : ' ') + y(p.value)).join(' ');
  const index = Math.min(data.length - 1, hover ?? data.length - 1);
  const point = data[index];
  const color = category ? CATEGORY_MAP[category].color : 'var(--primary)';
  return (
    <div className="fcr-history">
      <div className="record-line">
        <strong>FCR history</strong>
        <div>
          {[7, 30, 0].map((n) => (
            <button
              key={n}
              aria-pressed={n === span}
              onClick={() => {
                period(n);
                focus(null);
              }}
            >
              {n ? n + ' days' : 'All'}
            </button>
          ))}
        </div>
      </div>
      {point ? (
        <>
          <div className="history-readout" aria-live="polite">
            {dateLabel(point.day)}, {new Date(point.day * DAY).getUTCFullYear()} ·{' '}
            <b style={{ color }}>{point.value} FCR</b>
          </div>
          <div className="graph-wrap">
            <div className="graph-scale">
              <span>{high.toLocaleString()}</span>
              <span>{(high + low) / 2}</span>
              <span>{low}</span>
            </div>
            <svg
              ref={graph}
              viewBox={'0 0 ' + width + ' 166'}
              preserveAspectRatio="none"
              role="slider"
              tabIndex={0}
              aria-label="Explore FCR history"
              aria-valuemin={0}
              aria-valuemax={data.length - 1}
              aria-valuenow={index}
              aria-valuetext={dateLabel(point.day) + ' · ' + point.value}
              onKeyDown={(e) => {
                if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
                  e.preventDefault();
                  focus(
                    e.key === 'Home'
                      ? 0
                      : e.key === 'End'
                        ? data.length - 1
                        : Math.max(0, Math.min(data.length - 1, index + (e.key === 'ArrowLeft' ? -1 : 1))),
                  );
                }
              }}
              onPointerMove={inspect}
              onPointerDown={inspect}
            >
              <defs>
                <linearGradient id="fcr-area" x2="0" y2="1">
                  <stop stopColor={color} stopOpacity=".32" />
                  <stop offset="1" stopColor={color} stopOpacity=".015" />
                </linearGradient>
              </defs>
              {[8, 83, 158].map((v) => (
                <path key={v} d={'M0 ' + v + 'H' + width} stroke="#ccf4ff33" strokeDasharray="4 5" />
              ))}
              <path d={path + 'V158H' + x(data[0].day) + 'Z'} fill="url(#fcr-area)" />
              <path
                d={path}
                fill="none"
                stroke={color}
                strokeWidth="2.6"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <path d={'M' + x(point.day) + ' 8V158'} stroke={color} strokeDasharray="3 3" />
              {data.map((p) => (
                <circle
                  key={p.day}
                  cx={x(p.day)}
                  cy={y(p.value)}
                  r={point === p ? 5 : 2.8}
                  stroke={color}
                  strokeWidth={2}
                  fill="#163452"
                />
              ))}
            </svg>
          </div>
          <div className="record-line graph-dates">
            <span>{dateLabel(first)}</span>
            <span>Today</span>
          </div>
        </>
      ) : (
        <div className="empty-history">
          <TrendingUp />
          <span>Finish a game here to start your history.</span>
        </div>
      )}
    </div>
  );
}

export function RecordPanel({ profile, day, onSelectGame, gameTiers }: Personal) {
  const [category, select] = useState<Category>();
  const title = category ? CATEGORY_MAP[category].name : 'Overall';
  const score = category ? profile.categories[category].fcr : profile.overallFcr;
  const games = GAMES.filter((g) => g.implemented && (!category || categoriesOf(g).includes(category)));
  const weight = (g: GameMeta) =>
    (profile.games[g.id]?.weight ?? 0) / (category ? categoriesOf(g).length : 1);
  const total = games.reduce((sum, g) => sum + weight(g), 0);
  return (
    <section className="record-panel">
      <div className="record-hero">
        <div className="record-focus">
          <span className="eyebrow-label">Forethought Cognitive Record</span>
          <h2>{title} FCR</h2>
          <Dial score={score} />
          <Deltas profile={profile} day={day} category={category} />
          <small>
            {profile.totalPlays} plays · {profile.todayPlays} today · {profile.streakDays} day streak
          </small>
        </div>
        <RadarChart categories={profile.categories} selected={category} />
        <History key={category ?? 'all'} profile={profile} day={day} category={category} />
      </div>
      <div className="record-line">
        <h2>Categories</h2>
        <button aria-pressed={!category} onClick={() => select(undefined)}>
          Overall FCR
        </button>
      </div>
      <div className="record-categories">
        {CATEGORIES.map((c) => {
          const summary = profile.categories[c.id];
          return (
            <button
              key={c.id}
              aria-pressed={c.id === category}
              style={{ color: c.color }}
              onClick={() => select(c.id === category ? undefined : c.id)}
            >
              <span>
                <Emblem name={c.id} />
                {c.name}
              </span>
              <strong>{summary.fcr ?? '—'}</strong>
              <small>
                {summary.uniqueGamesPlayed} / {summary.totalGames} games
              </small>
              <i>
                <b style={{ width: (summary.fcr ?? 0) / 10 + '%' }} />
              </i>
            </button>
          );
        })}
      </div>
      <details className="score-guide">
        <summary>How FCR works</summary>
        <p>
          Each finished game earns up to 1,000 based on its own full-game target, your accuracy and the tier
          you played. Reaching the destination matters in Expedition. Practice and Daily Five stay separate.
        </p>
        <p>
          Up to nine recent results per game count. Recent plays count more, with unusual results limited near
          your usual range. Each game reaches full weight after four plays. A shared game splits its weight
          across categories and counts once overall. Unplayed games have no effect.
        </p>
        <p>
          Changes compare your record with 7 and 30 days ago. A dash means there’s no earlier score yet. FCR
          tracks your performance in Forethought games only. Imported device history counts toward personal
          progress. The leaderboard uses saved server history and verified plays.
        </p>
      </details>
      <h2>{title} contributions</h2>
      <div className="contributions">
        {games
          .sort((a, b) => weight(b) - weight(a))
          .map((g) => {
            const rating = profile.games[g.id];
            return (
              <button key={g.id} onClick={() => onSelectGame(g)}>
                <Portal game={g.id} tier={gameTiers[g.id] ?? 1} />
                <span>
                  {g.title}
                  <small>
                    {rating
                      ? rating.plays + ' played · ' + ((100 * weight(g)) / total).toFixed(1) + '% weight'
                      : 'Unplayed'}
                  </small>
                </span>
                <strong>
                  {rating?.fcr ?? '—'} <small>FCR</small>
                </strong>
                <ChevronRight size={16} />
              </button>
            );
          })}
      </div>
    </section>
  );
}
