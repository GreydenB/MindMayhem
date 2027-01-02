import type { Authenticate } from '../engine/account';
import { appName, logo, showPngFallback } from '../brand';
import { AccountDialog, ProfileDialog, Friends } from './Accounts';
import React, { useMemo, useState } from 'react';
import {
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
import { Avatar, Emblem } from './Emblem';
import { FeatureModel, Nightfall } from './Nightfall';
import { categoriesOf, CATEGORIES, CATEGORY_MAP, GAMES, GAME_MAP } from '../engine/categories';
import { FcrProfile, CognitiveCategory, GameMeta, LeaderboardEntry, PlayRecord } from '../types/game';
import { Today, RecordPanel } from './RecordPanel';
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
  avatar: UserProgress['avatar'];
  saveAvatar: (avatar: UserProgress['avatar']) => Promise<void>;
  syncStatus: 'local' | 'syncing' | 'synced' | 'offline';
  syncError: string | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSelectGame: (game: GameMeta) => void;
  onResetProgress: () => void;
  signIn: Authenticate;
  signOut: () => Promise<void>;
  onLoadLeaderboard: (user: string) => Promise<LeaderboardEntry[]>;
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
  avatar,
  saveAvatar,
  syncStatus,
  syncError,
  soundEnabled,
  onToggleSound,
  onSelectGame,
  onResetProgress,
  signIn,
  signOut,
  onLoadLeaderboard,
}) => {
  const [selectedCategories, setSelectedCategories] = useState<CognitiveCategory[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const [account, setAccount] = useState<'profile' | 'login' | null>(null);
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

  const [version, reload] = React.useReducer((n: number) => n + 1, 0);
  const openLeaderboard = () => {
    setLeaderboardOpen(true);
    setProgressOpen(false);
    setAccount(null);
    reload();
  };
  React.useEffect(() => {
    if (!leaderboardOpen || !username) {
      setLeaderboard([]);
      return;
    }
    let cancelled = false;
    setLeaderboardLoading(true);
    setLeaderboardErr(null);
    void onLoadLeaderboard(username).then(rows => {
      if (!cancelled) setLeaderboard(rows);
    }).catch(() => {
      if (!cancelled) setLeaderboardErr('Leaderboard unavailable. Try again when connected.');
    }).finally(() => {
      if (!cancelled) setLeaderboardLoading(false);
    });
    return () => { cancelled = true; };
  }, [leaderboardOpen, username, onLoadLeaderboard, version]);

  const gamesOpen = !progressOpen && !leaderboardOpen;
  return (
    <div className="dashboard" data-view={gamesOpen ? 'games' : progressOpen ? 'progress' : 'leaderboard'}>
      <Nightfall />
      <header className="nav-band">
        <div className="nav-inner">
          <button
            className="brand"
            onClick={() => {
              setLeaderboardOpen(false);
              setProgressOpen(false);
              setAccount(null);
              setSearchQuery('');
              setSelectedCategories([]);
              setFavoritesOnly(false);
              setSlide(0);
            }}
          >
            <img src={logo} width="41" height="41" alt="" onError={e => showPngFallback(e.currentTarget)} />
            <span>{appName}</span>
          </button>
          <nav aria-label="Main">
            <button
              aria-current={gamesOpen ? 'page' : undefined}
              onClick={() => {
                setLeaderboardOpen(false);
                setProgressOpen(false);
                setAccount(null);
              }}
            >
              <Emblem name="games" /> Games
            </button>
            <button
              aria-current={progressOpen ? 'page' : undefined}
              onClick={() => {
                setLeaderboardOpen(false);
                setProgressOpen(true);
                setAccount(null);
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
            {username && !leaderboardOpen && <Friends compact username={username} avatar={avatar} />}
            <button
              className="account"
              aria-label={username ? 'Profile for @' + username : 'Guest profile'}
              aria-haspopup="dialog"
              aria-expanded={account === 'profile'}
              onClick={() => setAccount('profile')}
            >
              <Avatar id={avatar} />
              <span>{displayName || username || 'Profile'}</span>
              {username && syncStatus === 'synced' && <Cloud size={15} />}
              {username && syncStatus === 'offline' && <CloudOff size={15} />}
              <ChevronDown size={16} />
            </button>
          </div>
        </div>
      </header>

      <main className="app-container">
        {syncError && <p role="alert">{syncError}</p>}
        {account === 'profile' && (
          <ProfileDialog key={username} username={username} avatar={avatar} saveAvatar={saveAvatar}
            preferences={preferences} untimed={untimed} savePreferences={savePreferences}
            openLogin={() => setAccount('login')} signOut={signOut} close={() => setAccount(null)} />
        )}
        {account === 'login' && (
          <AccountDialog avatar={avatar} saveAvatar={saveAvatar} signIn={signIn} close={() => setAccount(null)} />
        )}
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
                <h1>TCR leaderboard</h1>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setLeaderboardOpen(false)}>
                <X size={14} /> Close
              </button>
            </div>

            <div className="ranking-tools">
              <span>You and your friends · Verified training scores</span>
              {username && <Friends key={username} username={username} avatar={avatar} onChange={reload} />}
            </div>
            {!username ? (
              <button className="btn btn-primary" onClick={() => setAccount('login')}>Sign in to compare scores</button>
            ) : leaderboardLoading ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>Loading leaderboard...</div>
            ) : leaderboardErr ? (
              <div className="feedback-banner feedback-bad">{leaderboardErr}</div>
            ) : leaderboard.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                Finish a training game while signed in to earn your first TCR.
              </div>
            ) : (
              <table className="rankings">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Player</th>
                    <th scope="col">TCR</th>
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
                          <Avatar id={isMe ? avatar : row.avatar} />@{row.username}
                          {isMe && <span> (You)</span>}
                        </td>
                        <td data-heading="TCR">{row.overallFcr ?? '—'}</td>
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
              openProfile={() => setAccount('profile')}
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
                            Tier {gameTiers[game.id] ?? 1} · TCR {stats.fcr} · {stats.plays} played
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
