import React, { useMemo, useState } from 'react';
import {
  Brain, ChartNoAxesColumn, ChevronDown, ChevronLeft, ChevronRight, Cloud, CloudOff,
  Flame, Gamepad2, Heart, LayoutGrid, Lock, Play, Puzzle, RotateCcw, Search, Shuffle,
  Sparkles, Star, Target, Trophy, Volume2, VolumeX, X, Zap,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, GAMES, GAME_MAP } from '../engine/categories';
import {
  BrainProfile,
  CognitiveCategory,
  GameMeta,
  LeaderboardEntry,
  PlayRecord,
} from '../types/game';
import { RadarChart } from './RadarChart';

const firstGames = [
  'polar-drift', 'stray-dispatch', 'marsh-hop', 'train-of-thought',
  'plot-line', 'low-tide', 'pack-and-fold', 'constellations',
  'sous-chef', 'split-even', 'wake-memory', 'roll-call',
];
const library = [
  ...firstGames.map((id) => GAME_MAP[id]),
  ...GAMES.filter((game) => !firstGames.includes(game.id)),
];
const spotlights = [
  { id: 'pirates-journey', copy: 'Chart a course through dangerous waters, dodge pirate ships, and find the hidden treasure.' },
  { id: 'pond-watch', copy: 'Keep track of the koi as they swim past. Feed each one just once.' },
  { id: 'constellations', copy: 'Draw new patterns in the night sky. How many different constellations can you make?' },
];
const categoryIcons = {
  reasoning: Puzzle, speed: Zap, memory: Brain, attention: Target, flexibility: Shuffle,
  math: Lock, language: Lock,
};

function getFavorites(key: string): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

interface DashboardProps {
  profile: BrainProfile;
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
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  const bestByGame = useMemo(() => {
    const map = new Map<string, { bestCpi: number; plays: number }>();
    for (const r of records) {
      const cur = map.get(r.gameId);
      if (!cur) {
        map.set(r.gameId, { bestCpi: r.cpi, plays: 1 });
      } else {
        map.set(r.gameId, { bestCpi: Math.max(cur.bestCpi, r.cpi), plays: cur.plays + 1 });
      }
    }
    return map;
  }, [records]);

  const [progressOpen, setProgressOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const featured = GAME_MAP[spotlights[slide].id];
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
          try { localStorage.setItem(favoritesKey, JSON.stringify(next)); }
          catch { /* Keep session favorites if storage is disabled. */ }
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
      if (selectedCategories.length > 0 && !selectedCategories.includes(g.category)) {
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

  const recommendedGame = useMemo(() => {
    const unplayedReasoning = GAMES.find(
      (g) => g.category === 'reasoning' && !bestByGame.has(g.id)
    );
    if (unplayedReasoning) return unplayedReasoning;
    const unplayedAny = GAMES.find((g) => g.implemented && !bestByGame.has(g.id));
    if (unplayedAny) return unplayedAny;

    const activeCats = CATEGORIES.filter((c) => c.phase === 'active').sort((a, b) => {
      const sa = profile.categories[a.id].cpi ?? 0;
      const sb = profile.categories[b.id].cpi ?? 0;
      return sa - sb;
    });
    const targetCat = activeCats[0]?.id ?? 'reasoning';
    const catGames = GAMES.filter((g) => g.category === targetCat);
    return catGames[Math.floor(records.length % catGames.length)] ?? GAMES[0];
  }, [bestByGame, profile, records.length]);

  const activeCategoryCount = CATEGORIES.filter((c) => c.phase === 'active').length;

  const submitUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccountErr(null);
    setAccountBusy(true);
    try {
      await onSignInUsername(usernameInput);
      setAccountOpen(false);
    } catch (err) {
      setAccountErr(err instanceof Error ? err.message : 'Could not load profile');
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
      setLeaderboardErr(err instanceof Error ? err.message : 'Leaderboard unavailable');
    } finally {
      setLeaderboardLoading(false);
    }
  };

  const gamesOpen = !progressOpen && !leaderboardOpen;
  return (
    <div className="dashboard">
      <header className="nav-band">
        <div className="nav-inner">
          <div className="brand">
            <img src="/icon.svg" width="41" height="41" alt="" />
            <span>Mind<span>Mayhem</span></span>
          </div>
          <nav aria-label="Main">
            <button aria-current={gamesOpen ? 'page' : undefined} onClick={() => {
              setLeaderboardOpen(false);
              setProgressOpen(false);
              setAccountOpen(false);
            }}><Gamepad2 /> Games</button>
            <button aria-current={progressOpen ? 'page' : undefined} onClick={() => {
              setLeaderboardOpen(false);
              setProgressOpen(true);
              setAccountOpen(false);
            }}><ChartNoAxesColumn /> Progress</button>
            <button aria-current={leaderboardOpen ? 'page' : undefined} onClick={openLeaderboard}>
              <Trophy /> Leaderboard
            </button>
          </nav>
          <div className="topbar-actions">
            <span className="streak" title={`${profile.streakDays} day streak`}>
              <Flame size={21} fill="#ff9748" color="#ff9748" /> {profile.streakDays}
            </span>
            <button className="sound" onClick={onToggleSound} aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}>
              {soundEnabled ? <Volume2 size={21} /> : <VolumeX size={21} />}
            </button>
            <button className="account" aria-label={`Profile for ${displayName || username || 'Guest'}`} aria-expanded={accountOpen} onClick={() => {
              setUsernameInput(username ?? '');
              setAccountErr(null);
              setAccountOpen(!accountOpen);
            }}>
              <img src="/art/dispatch/fox.webp" alt="" />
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
          <div
            className="card"
            style={{
              marginBottom: 18,
              padding: '14px 18px',
              borderLeft: '4px solid var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
              flexWrap: 'wrap',
            }}
          >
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
                aria-label="Username" placeholder="Username"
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
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAccountOpen(false)}>
                <X size={14} /> Close
              </button>
            </form>
          </div>
        )}

        {/* Friends Leaderboard Panel */}
        {leaderboardOpen && (
          <div className="card" style={{ marginBottom: 20, borderTop: '3px solid var(--primary)' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Trophy size={18} color="#ffbf59" />
                <strong style={{ color: '#ffffff' }}>Friends Leaderboard</strong>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setLeaderboardOpen(false)}>
                <X size={14} /> Close
              </button>
            </div>

            {leaderboardLoading ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                Loading leaderboard...
              </div>
            ) : leaderboardErr ? (
              <div className="feedback-banner feedback-bad">{leaderboardErr}</div>
            ) : leaderboard.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                No cloud profiles yet—set a username and complete a game to claim #1!
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                  <thead>
                    <tr
                      style={{
                        borderBottom: '1px solid var(--border-strong)',
                        color: 'var(--text-muted)',
                        textAlign: 'left',
                      }}
                    >
                      <th style={{ padding: '8px 6px' }}>#</th>
                      <th style={{ padding: '8px 6px' }}>Player</th>
                      <th style={{ padding: '8px 6px' }}>BQ</th>
                      <th style={{ padding: '8px 6px' }}>CPI</th>
                      <th style={{ padding: '8px 6px' }}>Reason</th>
                      <th style={{ padding: '8px 6px' }}>Speed</th>
                      <th style={{ padding: '8px 6px' }}>Memory</th>
                      <th style={{ padding: '8px 6px' }}>Attn</th>
                      <th style={{ padding: '8px 6px' }}>Flex</th>
                      <th style={{ padding: '8px 6px' }}>Plays</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaderboard.map((row, idx) => {
                      const isMe = username === row.username;
                      return (
                        <tr
                          key={row.username}
                          style={{
                            borderBottom: '1px solid var(--border)',
                            background: isMe ? 'rgba(245, 108, 23, 0.12)' : 'transparent',
                          }}
                        >
                          <td
                            style={{
                              padding: '8px 6px',
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 800,
                            }}
                          >
                            {idx + 1}
                          </td>
                          <td style={{ padding: '8px 6px', fontWeight: 700, color: '#ffffff' }}>
                            @{row.displayName || row.username}
                            {isMe && (
                              <span
                                style={{
                                  marginLeft: 6,
                                  fontSize: '0.72rem',
                                  color: 'var(--primary)',
                                }}
                              >
                                (You)
                              </span>
                            )}
                          </td>
                          <td
                            style={{
                              padding: '8px 6px',
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 800,
                            }}
                          >
                            {row.brainQuotient ?? '—'}
                          </td>
                          <td
                            style={{
                              padding: '8px 6px',
                              fontFamily: 'var(--font-mono)',
                              color: 'var(--teal)',
                              fontWeight: 700,
                            }}
                          >
                            {row.overallCpi ?? '—'}
                          </td>
                          <td style={{ padding: '8px 6px', fontFamily: 'var(--font-mono)' }}>
                            {row.categoryCpis?.reasoning ?? '—'}
                          </td>
                          <td style={{ padding: '8px 6px', fontFamily: 'var(--font-mono)' }}>
                            {row.categoryCpis?.speed ?? '—'}
                          </td>
                          <td style={{ padding: '8px 6px', fontFamily: 'var(--font-mono)' }}>
                            {row.categoryCpis?.memory ?? '—'}
                          </td>
                          <td style={{ padding: '8px 6px', fontFamily: 'var(--font-mono)' }}>
                            {row.categoryCpis?.attention ?? '—'}
                          </td>
                          <td style={{ padding: '8px 6px', fontFamily: 'var(--font-mono)' }}>
                            {row.categoryCpis?.flexibility ?? '—'}
                          </td>
                          <td style={{ padding: '8px 6px', fontFamily: 'var(--font-mono)' }}>
                            {row.totalPlays}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {progressOpen && (<>
        {/* Hero Summary + Radar */}
        <section className="hero-grid">
          <div className="card iq-panel">
            <div>
              <div className="iq-header">
                <div>
                  <div className="eyebrow-label">Brain Quotient (BQ) • Overall Score</div>
                  <div className="iq-score-row">
                    <div className="iq-big">
                      {profile.brainQuotient !== null ? profile.brainQuotient : '—'}
                    </div>
                    <div className="cpi-readout">
                      CPI {profile.overallCpi !== null ? profile.overallCpi : '—'} / 2000
                    </div>
                  </div>
                  <div style={{ marginTop: 6, color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                    Standing: <strong style={{ color: '#ffffff' }}>{profile.tierLabel}</strong> •{' '}
                    {profile.ratedCategories}/{activeCategoryCount} active categories calibrated
                  </div>
                </div>

                <button className="btn btn-primary" onClick={() => onSelectGame(recommendedGame)}>
                  <Sparkles size={15} /> Play {recommendedGame.title}
                </button>
              </div>
            </div>

            <div className="stat-strip">
              <div className="stat-box">
                <div className="stat-box-label">Games Played</div>
                <div className="stat-box-val">{profile.totalPlays}</div>
              </div>
              <div className="stat-box">
                <div className="stat-box-label">Today</div>
                <div className="stat-box-val">{profile.todayPlays} / 5</div>
              </div>
              <div className="stat-box">
                <div className="stat-box-label">Streak</div>
                <div
                  className="stat-box-val"
                  style={{ display: 'flex', alignItems: 'center', gap: 5 }}
                >
                  <Flame size={16} color="#f56c17" /> {profile.streakDays}d
                </div>
              </div>
            </div>
          </div>

          <div
            className="card"
            style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                fontWeight: 800,
                letterSpacing: '0.07em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                marginBottom: 4,
              }}
            >
              Cognitive profile
            </div>
            <RadarChart categories={profile.categories} />
          </div>
        </section>

        {/* Multi-Select Toggleable Category Score Strip */}
        <section className="cat-scores-list">
          {CATEGORIES.map((cat) => {
            const sum = profile.categories[cat.id];
            const isSelected = selectedCategories.includes(cat.id);
            const pct = sum.cpi ? Math.min(100, Math.round((sum.cpi / 2000) * 100)) : 0;
            return (
              <button
                key={cat.id}
                className={`cat-score-chip ${isSelected ? 'active' : ''}`}
                style={{ borderTop: `3px solid ${cat.color}` }}
                onClick={() => { setSelectedCategories([cat.id]); setFavoritesOnly(false); setSearchQuery(''); setProgressOpen(false); }}
                disabled={cat.phase !== 'active'} title="Browse category"
              >
                <div className="cat-chip-top">
                  <span style={{ color: cat.color }}>{cat.name}</span>
                  {cat.phase === 'upcoming' ? (
                    <Lock size={13} color="#66738a" />
                  ) : (
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.7rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {sum.uniqueGamesPlayed}/{sum.totalGames}
                    </span>
                  )}
                </div>
                <div className="cat-chip-cpi">
                  {cat.phase === 'upcoming' ? 'Later' : sum.cpi ?? '—'}
                </div>
                <div className="cat-bar-track">
                  <div className="cat-bar-fill" style={{ width: `${pct}%`, background: cat.color }} />
                </div>
              </button>
            );
          })}
        </section>

          {!confirmReset ? (
            <button className="nav-btn" disabled={!records.length} onClick={() => setConfirmReset(true)}>
              <RotateCcw size={15} /> Reset progress
            </button>
          ) : (
            <div className="reset">
              Clear your scores and tiers?
              <button className="btn btn-danger" onClick={() => { onResetProgress(); setConfirmReset(false); }}>Confirm reset</button>
              <button className="btn btn-secondary" onClick={() => setConfirmReset(false)}>Cancel</button>
            </div>
          )}
        </>)}

        {gamesOpen && (<>
          <section className="spotlight" aria-label="Featured games" aria-roledescription="carousel">
            <img className="hero-art" src={`/art/covers/${featured.id}.webp`} alt="" fetchPriority="high" />
            <div className="feature-copy" aria-live="polite">
              <div className="feature-label"><Star size={16} fill="currentColor" /> Featured game</div>
              <h1>{featured.title}</h1>
              <p>{spotlights[slide].copy}</p>
              <div className="feature-actions">
                <button className="btn btn-primary" onClick={() => onSelectGame(featured)}>
                  <Play size={18} fill="currentColor" /> Play now
                </button>
                {favoriteButton(featured)}
              </div>
            </div>
            <div className="slide-controls">
              <button aria-label="Previous game" onClick={() => setSlide((slide + spotlights.length - 1) % spotlights.length)}>
                <ChevronLeft />
              </button>
              {spotlights.map(({ id }, i) => (
                <button className="indicator" key={id} aria-label={`Show ${GAME_MAP[id].title}`}
                  aria-pressed={slide === i} onClick={() => setSlide(i)} />
              ))}
              <button aria-label="Next game" onClick={() => setSlide((slide + 1) % spotlights.length)}>
                <ChevronRight />
              </button>
            </div>
          </section>
          <div className="library-heading">
            <h2>Game library <span aria-live="polite">{filteredGames.length}</span></h2>
            <label className="game-search">
              <Search size={18} />
              <input type="search" aria-label="Search games" placeholder="Search games..." value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)} />
            </label>
          </div>
          <div className="filters" role="group" aria-label="Filter games">
            <button aria-pressed={!selectedCategories.length && !favoritesOnly}
              onClick={() => { setSelectedCategories([]); setFavoritesOnly(false); }}>
              <LayoutGrid /> All games
            </button>
            {CATEGORIES.filter((cat) => cat.phase === 'active').map((cat) => {
              const Icon = categoryIcons[cat.id];
              return (
                <button key={cat.id} aria-pressed={selectedCategories.includes(cat.id)} onClick={() => toggleCategory(cat.id)}>
                  <Icon color={cat.color} /> {cat.name}
                </button>
              );
            })}
            <button className="saved-filter" aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly(!favoritesOnly)}>
              <Heart fill={favoritesOnly ? 'currentColor' : 'none'} /> Favorites
            </button>
          </div>
          <section className="games-grid" aria-label="Games">
            {filteredGames.map((game, i) => {
              const cat = CATEGORY_MAP[game.category];
              const Icon = categoryIcons[game.category];
              const stats = bestByGame.get(game.id);
              return (
                <article className="game-card" key={game.id}>
                  <button className="launch" onClick={() => onSelectGame(game)} aria-label={`Play ${game.title}`}>
                    <img src={`/art/covers/${game.id}.webp`} loading={i < 8 ? 'eager' : 'lazy'} alt="" />
                    <span className="card-copy">
                      <strong>{game.title}</strong>
                      <span className="game-meta">
                        <span style={{ color: cat.color }}><Icon size={15} />{cat.name}</span>
                        <span>{game.durationLabel}</span>
                      </span>
                      {stats && <span className="game-history">Tier {gameTiers[game.id] ?? 1} · Best CPI {stats.bestCpi} · {stats.plays} played</span>}
                    </span>
                  </button>
                  {favoriteButton(game)}
                </article>
              );
            })}
          </section>
          {!filteredGames.length && (
            <div className="card empty">
              {favoritesOnly && !favorites.length ? 'Tap the heart on a game to save it here.' : 'No games match your filters.'}
              <button className="btn btn-secondary" onClick={() => {
                setSelectedCategories([]); setFavoritesOnly(false); setSearchQuery('');
              }}>Show all games</button>
            </div>
          )}
        </>)}
      </main>
    </div>
  );
};
