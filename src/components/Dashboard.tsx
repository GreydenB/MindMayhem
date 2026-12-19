import React, { useMemo, useState } from 'react';
import {
  Settings as Gear,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudOff,
  Flame,
  Heart,
  Play,
  RotateCcw,
  Search,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Portal } from './Portal';
import { Emblem, FoxMark } from './Emblem';
import { FeatureModel, Nightfall } from './Nightfall';
import { categoriesOf, CATEGORIES, CATEGORY_MAP, GAMES, GAME_MAP } from '../engine/categories';
import { FcrProfile, CognitiveCategory, GameMeta, LeaderboardEntry, PlayRecord } from '../types/game';
import { Today, Settings, RecordPanel } from './RecordPanel';
import { dailyCategories } from '../play/daily';
import { featuredGames } from '../engine/training';
import { trainingLength } from '../play/registry';
import type { UserProgress } from '../types/game';

const firstGames = [
  'polar-drift',
  'stray-dispatch',
  'marsh-hop',
  'train-of-thought',
  'plot-line',
  'low-tide',
  'pack-and-fold',
  'constellations',
  'sous-chef',
  'split-even',
  'wake-memory',
  'roll-call',
];
const library = [
  ...firstGames.map((id) => GAME_MAP[id]),
  ...GAMES.filter((game) => !firstGames.includes(game.id)),
];

function getFavorites(key: string): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(saved) ? saved.filter((id) => Object.hasOwn(GAME_MAP, id)) : [];
  } catch {
    return [];
  }
}

interface DashboardProps {
  day: number;
  preferences: CognitiveCategory[];
  training: UserProgress['training'];
  untimed: boolean;
  savePreferences: (ids: CognitiveCategory[], untimed: boolean) => Promise<void>;
  onDaily: () => void;
  profile: FcrProfile;
  records: PlayRecord[];
  gameTiers: Record<string, number>;
  username: string | null;
  displayName: string | null;
  syncStatus: 'local' | 'syncing' | 'synced' | 'offline';
  syncError: string | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSelectGame: (game: GameMeta) => void;
  onResetProgress: () => void;
  onSignInUsername: (rawUsername: string) => Promise<void>;
  onSignOutLocal: () => void;
  onLoadLeaderboard: () => Promise<LeaderboardEntry[]>;
}

export const Dashboard: React.FC<DashboardProps> = ({
  day,
  training,
  preferences,
  untimed,
  savePreferences,
  onDaily,
  profile,
  records,
  gameTiers,
  username,
  displayName,
  syncStatus,
  syncError,
  soundEnabled,
  onToggleSound,
  onSelectGame,
  onResetProgress,
  onSignInUsername,
  onSignOutLocal,
  onLoadLeaderboard,
}) => {
  const [selectedCategories, setSelectedCategories] = useState<CognitiveCategory[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const [accountOpen, setAccountOpen] = useState(false);
  const [usernameInput, setUsernameInput] = useState(username ?? '');
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountErr, setAccountErr] = useState<string | null>(null);

  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardErr, setLeaderboardErr] = useState<string | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  const toggleCategory = (catId: CognitiveCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId],
    );
  };

  const [progressOpen, setProgressOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const spotlights = useMemo(() => featuredGames(day), [day]);
  React.useEffect(() => setSlide(0), [day]);
  const featured = spotlights[slide];
  const [settingsOpen, settings] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const favoritesKey = 'mindmayhem.favorites.' + (username ? '@' + username : 'guest');
  const [favorites, setFavorites] = useState(() => getFavorites(favoritesKey));
  React.useEffect(() => {
    setFavorites(getFavorites(favoritesKey));
    setFavoritesOnly(false);
  }, [favoritesKey]);

  function favoriteButton(game: GameMeta) {
    const saved = favorites.includes(game.id);
    return (
      <button
        className="favorite"
        aria-label={`Favorite ${game.title}`}
        aria-pressed={saved}
        onClick={() => {
          const next = saved ? favorites.filter((id) => id !== game.id) : [...favorites, game.id];
          setFavorites(next);
          try {
            localStorage.setItem(favoritesKey, JSON.stringify(next));
          } catch {
            /* Keep session favorites if storage is disabled. */
          }
        }}
      >
        <Heart size={19} fill={saved ? 'currentColor' : 'none'} />
      </button>
    );
  }

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return library.filter((g) => {
      if (favoritesOnly && !favorites.includes(g.id)) return false;
      if (selectedCategories.length > 0 && !categoriesOf(g).some((id) => selectedCategories.includes(id))) {
        return false;
      }
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.cognitiveFocus.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q)
      );
    });
  }, [selectedCategories, searchQuery, favoritesOnly, favorites]);

  const submitUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccountErr(null);
    setAccountBusy(true);
    try {
      await onSignInUsername(usernameInput);
      setAccountOpen(false);
    } catch (err) {
      setAccountErr(
        err instanceof SyntaxError
          ? 'Profile sync is unavailable. Your local progress is safe.'
          : err instanceof Error
            ? err.message
            : 'Could not load profile',
      );
    } finally {
      setAccountBusy(false);
    }
  };

  const openLeaderboard = async () => {
    setLeaderboardOpen(true);
    setProgressOpen(false);
    setAccountOpen(false);
    setLeaderboardLoading(true);
    setLeaderboardErr(null);
    try {
      const rows = await onLoadLeaderboard();
      setLeaderboard(rows);
    } catch (err) {
      setLeaderboardErr(
        err instanceof SyntaxError
          ? 'Leaderboard unavailable. Try again when the server is connected.'
          : err instanceof Error
            ? err.message
            : 'Leaderboard unavailable',
      );
    } finally {
      setLeaderboardLoading(false);
    }
  };

  const gamesOpen = !progressOpen && !leaderboardOpen;
  return (
    <div className="dashboard" data-view={gamesOpen ? 'games' : progressOpen ? 'progress' : 'leaderboard'}>
      <Nightfall />
      {settingsOpen && (
        <Settings initial={preferences} untimed={untimed} save={savePreferences} close={() => settings(false)} />
      )}
      <header className="nav-band">
        <div className="nav-inner">
          <button
            className="brand"
            onClick={() => {
              setLeaderboardOpen(false);
              setProgressOpen(false);
              setAccountOpen(false);
              setSearchQuery('');
              setSelectedCategories([]);
              setFavoritesOnly(false);
              setSlide(0);
            }}
          >
            <img src="/icon.svg" width="41" height="41" alt="" />
            <span>Forethought</span>
          </button>
          <nav aria-label="Main">
            <button
              aria-current={gamesOpen ? 'page' : undefined}
              onClick={() => {
                setLeaderboardOpen(false);
                setProgressOpen(false);
                setAccountOpen(false);
              }}
            >
              <Emblem name="games" /> Games
            </button>
            <button
              aria-current={progressOpen ? 'page' : undefined}
              onClick={() => {
                setLeaderboardOpen(false);
                setProgressOpen(true);
                setAccountOpen(false);
              }}
            >
              <Emblem name="progress" /> Progress
            </button>
            <button aria-current={leaderboardOpen ? 'page' : undefined} onClick={openLeaderboard}>
              <Emblem name="leaderboard" /> Leaderboard
            </button>
          </nav>
          <div className="topbar-actions">
            <span className="streak" title={`${profile.streakDays} day streak`}>
              <Flame size={21} fill="var(--gold)" color="var(--gold)" /> {profile.streakDays}
            </span>
            <button
              className="sound"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            >
              {soundEnabled ? <Volume2 size={21} /> : <VolumeX size={21} />}
            </button>
            <button aria-label="Settings" onClick={() => settings(true)}>
              <Gear size={19} />
            </button>
            <button
              className="account"
              aria-label={`Profile for ${displayName || username || 'Guest'}`}
              aria-expanded={accountOpen}
              onClick={() => {
                setUsernameInput(username ?? '');
                setAccountErr(null);
                setAccountOpen(!accountOpen);
              }}
            >
              <FoxMark />
              <span>{displayName || username || 'Guest'}</span>
              {username && syncStatus === 'synced' && <Cloud size={15} />}
              {username && syncStatus === 'offline' && <CloudOff size={15} />}
              <ChevronDown size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="app-container">
        {/* Username Sign-In / Switcher Panel */}
        {accountOpen && (
          <div className="card account-panel">
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.94rem', color: '#ffffff' }}>
                {username ? `Signed in as @${username}` : 'Save your progress across devices'}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {username
                  ? 'Enter a different username to switch profiles. Favorites stay on this device.'
                  : 'Choose a username with 2–24 characters to sync your scores and join the leaderboard. Profiles have no password.'}
              </div>
              {(accountErr || syncError) && (
                <div style={{ fontSize: '0.78rem', color: '#fca5a5', marginTop: 4 }}>
                  {accountErr ?? syncError}
                </div>
              )}
            </div>

            <form
              onSubmit={submitUsername}
              style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}
            >
              <input
                type="text"
                aria-label="Username"
                placeholder="Username"
                maxLength={24}
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                style={{
                  background: 'var(--surface-alt)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: 4,
                  padding: '7px 11px',
                  color: 'var(--text)',
                  fontSize: '0.86rem',
                  width: 170,
                  outline: 'none',
                }}
              />
              <button className="btn btn-primary btn-sm" type="submit" disabled={accountBusy}>
                {accountBusy ? 'Syncing...' : username ? 'Switch / Load' : 'Save & Sync'}
              </button>
              {username && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    onSignOutLocal();
                    setAccountOpen(false);
                  }}
                >
                  Use Guest
                </button>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setAccountOpen(false)}
              >
                <X size={14} /> Close
              </button>
            </form>
          </div>
        )}

        {/* Friends Leaderboard Panel */}
        {leaderboardOpen && (
          <div className="card ranking-panel">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Emblem name="leaderboard" color="var(--gold)" />
                <h1>Leaderboard</h1>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setLeaderboardOpen(false)}>
                <X size={14} /> Close
              </button>
            </div>

            {leaderboardLoading ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>Loading leaderboard...</div>
            ) : leaderboardErr ? (
              <div className="feedback-banner feedback-bad">{leaderboardErr}</div>
            ) : leaderboard.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                No cloud profiles yet—set a username and complete a game to claim #1!
              </div>
            ) : (
              <table className="rankings">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Player</th>
                    <th scope="col">FCR</th>
                    <th scope="col">Plays</th>
                    {CATEGORIES.map((cat) => (
                      <th scope="col" key={cat.id}>
                        {cat.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((row, idx) => {
                    const isMe = username === row.username;
                    return (
                      <tr key={row.username} data-current={isMe}>
                        <td>{idx + 1}</td>
                        <td>
                          @{row.displayName || row.username}
                          {isMe && <span> (You)</span>}
                        </td>
                        <td data-heading="FCR">{row.overallFcr ?? '—'}</td>
                        <td data-heading="Plays">{row.totalPlays}</td>
                        {CATEGORIES.map((cat) => (
                          <td key={cat.id} data-heading={cat.shortName}>
                            {row.categoryFcr?.[cat.id] ?? '—'}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {progressOpen && (
          <>
            <h1 className="page-title">Your progress</h1>
            <RecordPanel day={day} profile={profile} onSelectGame={onSelectGame} gameTiers={gameTiers} />
            {!confirmReset ? (
              <button className="nav-btn" disabled={!records.length} onClick={() => setConfirmReset(true)}>
                <RotateCcw size={15} /> Reset progress
              </button>
            ) : (
              <div className="reset">
                Clear your scores and tiers?
                <button
                  className="btn btn-danger"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                >
                  Confirm reset
                </button>
                <button className="btn btn-secondary" onClick={() => setConfirmReset(false)}>
                  Cancel
                </button>
              </div>
            )}
          </>
        )}

        {gamesOpen && (
          <>
            <section className="spotlight" aria-label="Featured games" aria-roledescription="carousel">
              <FeatureModel game={featured.id} tier={gameTiers[featured.id] ?? 1} />
              <div className="feature-copy" aria-live="polite">
                <div className="feature-label">
                  <i /> Featured game
                </div>
                <h1>{featured.title}</h1>
                <p>{featured.tagline}</p>
                <div className="feature-actions">
                  <button
                    className="btn btn-primary"
                    onClick={() => onSelectGame(featured)}
                    aria-description={`Tier ${gameTiers[featured.id] ?? 1}`}
                  >
                    <Play size={18} fill="currentColor" /> Play now
                  </button>
                  {favoriteButton(featured)}
                  <div className="slide-controls">
                    <button
                      aria-label="Previous game"
                      onClick={() => setSlide((slide + spotlights.length - 1) % spotlights.length)}
                    >
                      <ChevronLeft />
                    </button>
                    {spotlights.map(({ id }, i) => (
                      <button
                        className="indicator"
                        key={id}
                        aria-label={`Show ${GAME_MAP[id].title}`}
                        aria-pressed={slide === i}
                        onClick={() => setSlide(i)}
                      />
                    ))}
                    <button aria-label="Next game" onClick={() => setSlide((slide + 1) % spotlights.length)}>
                      <ChevronRight />
                    </button>
                  </div>
                </div>
              </div>
            </section>
            <Today
              profile={profile}
              day={day}
              training={training}
              records={records}
              gameTiers={gameTiers}
              onSelectGame={onSelectGame}
              progress={() => setProgressOpen(true)}
              settings={() => settings(true)}
            />
            <button className="daily-entry" onClick={onDaily}>
              <span aria-hidden="true">
                {dailyCategories.map((c) => (
                  <i key={c.id} style={{ background: c.color }} />
                ))}
              </span>
              <strong>The Daily Five</strong>
              <small>New games at 12 AM CT</small>
              <ChevronRight />
            </button>
            <div className="library-heading">
              <h2>
                Game library <span aria-live="polite">{filteredGames.length}</span>
              </h2>
              <label className="game-search">
                <Search size={18} />
                <input
                  type="search"
                  aria-label="Search games"
                  placeholder="Search games"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                />
              </label>
            </div>
            <div className="filters" role="group" aria-label="Filter games">
              <button
                aria-pressed={!selectedCategories.length && !favoritesOnly}
                onClick={() => {
                  setSelectedCategories([]);
                  setFavoritesOnly(false);
                }}
              >
                <Emblem name="all" /> All games
              </button>
              {CATEGORIES.map((cat) => {
                return (
                  <button
                    key={cat.id}
                    aria-pressed={selectedCategories.includes(cat.id)}
                    onClick={() => toggleCategory(cat.id)}
                  >
                    <Emblem name={cat.id} color={cat.color} /> {cat.name}
                  </button>
                );
              })}
              <button
                className="saved-filter"
                aria-pressed={favoritesOnly}
                onClick={() => setFavoritesOnly(!favoritesOnly)}
              >
                <Heart fill={favoritesOnly ? 'currentColor' : 'none'} /> Favorites
              </button>
            </div>
            <section className="games-grid" aria-label="Games">
              {filteredGames.map((game) => {
                const tags = categoriesOf(game).map((id) => CATEGORY_MAP[id]);
                const stats = profile.games[game.id];
                return (
                  <article className="game-card" key={game.id}>
                    <button
                      className="launch"
                      onClick={() => onSelectGame(game)}
                      aria-label={`Play ${game.title}`}
                      aria-description={`Tier ${gameTiers[game.id] ?? 1}`}
                    >
                      <Portal game={game.id} tier={gameTiers[game.id] ?? 1} />
                      <span className="card-copy">
                        <strong>{game.title}</strong>
                        <span className="game-meta">
                          <span>
                            {tags.map((cat, i) => (
                              <span key={cat.id} style={{ color: cat.color }}>
                                {i > 0 && ' · '}
                                {cat.name}
                              </span>
                            ))}
                          </span>
                          <span className="length">{trainingLength(game, untimed)}</span>
                        </span>
                        {stats && (
                          <span className="game-history">
                            Tier {gameTiers[game.id] ?? 1} · FCR {stats.fcr} · {stats.plays} played
                          </span>
                        )}
                      </span>
                    </button>
                    {favoriteButton(game)}
                  </article>
                );
              })}
            </section>
            {!filteredGames.length && (
              <div className="card empty">
                {favoritesOnly && !favorites.length
                  ? 'Tap the heart on a game to save it here.'
                  : 'No games match your filters.'}
                <button
                  className="btn btn-secondary"
                  onClick={() => {
                    setSelectedCategories([]);
                    setFavoritesOnly(false);
                    setSearchQuery('');
                  }}
                >
                  Show all games
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};
