import React, { useMemo, useState } from 'react';
import {
  Brain,
  Cloud,
  CloudOff,
  Flame,
  Lock,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, GAMES } from '../engine/categories';
import { renderGameIcon } from '../engine/gameIcons';
import {
  BrainProfile,
  CognitiveCategory,
  GameMeta,
  LeaderboardEntry,
  PlayRecord,
} from '../types/game';
import { RadarChart } from './RadarChart';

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

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GAMES.filter((g) => {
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
  }, [selectedCategories, searchQuery]);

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

  const onlyUpcomingSelected =
    selectedCategories.length > 0 &&
    selectedCategories.every((c) => CATEGORY_MAP[c].phase === 'upcoming');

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

  return (
    <div>
      {/* Dark Navy Top Header */}
      <header className="nav-band">
        <div className="nav-inner">
          <div className="brand">
            <div className="brand-logo">
              <Brain size={21} />
            </div>
            <div>
              <div className="brand-title">MindMayhem</div>
              <div className="brand-sub">Cognitive Training • 31 Exercises Across 5 Active Domains</div>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              className="nav-btn"
              onClick={() => {
                setUsernameInput(username ?? '');
                setAccountErr(null);
                setAccountOpen((o) => !o);
                setLeaderboardOpen(false);
              }}
            >
              <User size={14} />
              {username ? `@${displayName ?? username}` : 'Set Username'}
              {username &&
                (syncStatus === 'synced' ? (
                  <Cloud size={13} color="#4ade80" />
                ) : syncStatus === 'offline' ? (
                  <CloudOff size={13} color="#fca5a5" />
                ) : null)}
            </button>

            <button className="nav-btn" onClick={openLeaderboard}>
              <Trophy size={14} color="#fbbf24" /> Leaderboard
            </button>

            <button
              className="nav-btn"
              onClick={onToggleSound}
              title={soundEnabled ? 'Sound On' : 'Sound Muted'}
            >
              {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              {soundEnabled ? 'Audio' : 'Muted'}
            </button>

            {!confirmReset ? (
              <button
                className="nav-btn"
                onClick={() => setConfirmReset(true)}
                disabled={records.length === 0}
              >
                <RotateCcw size={13} /> Reset
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                  }}
                >
                  Confirm
                </button>
                <button className="nav-btn" onClick={() => setConfirmReset(false)}>
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="app-container">
        {/* Username Sign-In / Switcher Panel */}
        {(accountOpen || !username) && (
          <div
            className="card"
            style={{
              marginBottom: 18,
              padding: '14px 18px',
              borderLeft: '4px solid var(--orange)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.94rem', color: '#ffffff' }}>
                {username ? `Signed in as @${username}` : 'Enter a Username to Save & Sync Your Stats'}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {username
                  ? 'Type any username to switch profiles or create a new friend account (no password needed).'
                  : 'Pick a handle (2-24 chars) to save your Brain Quotient, game tiers, and join the Friends Leaderboard.'}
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
                placeholder="e.g. greyden"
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
              {accountOpen && username && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setAccountOpen(false)}
                >
                  <X size={14} />
                </button>
              )}
            </form>
          </div>
        )}

        {/* Friends Leaderboard Panel */}
        {leaderboardOpen && (
          <div className="card" style={{ marginBottom: 20, borderTop: '3px solid var(--orange)' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Trophy size={18} color="#f56c17" />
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
                                  color: 'var(--orange)',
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
                  <Sparkles size={15} /> Train Next: {recommendedGame.title}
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
              7-Category Cognitive Profile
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
                onClick={() => toggleCategory(cat.id)}
                title="Click to toggle category filter"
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

        {/* Filter Status + Search Toolbar (Single Selector) */}
        <div className="filter-row">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', fontSize: '0.84rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>
              {selectedCategories.length === 0 ? (
                <>
                  Showing <strong style={{ color: '#ffffff' }}>All ({filteredGames.length})</strong> — click
                  category cards above to filter any mix
                </>
              ) : (
                <>
                  Filtering:{' '}
                  {selectedCategories.map((c, i) => (
                    <React.Fragment key={c}>
                      {i > 0 && <span style={{ color: 'var(--text-dim)' }}>, </span>}
                      <strong style={{ color: CATEGORY_MAP[c].color }}>
                        {CATEGORY_MAP[c].name}
                      </strong>
                    </React.Fragment>
                  ))}{' '}
                  <span style={{ color: 'var(--text-muted)' }}>({filteredGames.length})</span>
                </>
              )}
            </span>

            {selectedCategories.length > 0 && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedCategories([])}
              >
                Clear Filter
              </button>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: 'var(--surface)',
              border: '1px solid var(--border-strong)',
              borderRadius: 4,
              padding: '6px 11px',
            }}
          >
            <Search size={14} color="#98a4b8" />
            <input
              type="text"
              placeholder="Search games..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text)',
                fontSize: '0.84rem',
                width: 170,
              }}
            />
          </div>
        </div>

        {onlyUpcomingSelected ? (
          <div className="card" style={{ textAlign: 'center', padding: 36 }}>
            <Lock size={26} color="#98a4b8" style={{ marginBottom: 8 }} />
            <h3 style={{ margin: '0 0 6px', color: '#ffffff' }}>Phase 2 Categories — Coming Next</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: 520, margin: '0 auto' }}>
              Math and Language games are scheduled for Phase 2 and already wired into the
              7-category radar and scoring system.
            </p>
          </div>
        ) : (
          <section className="games-grid">
            {filteredGames.map((game) => {
              const cat = CATEGORY_MAP[game.category];
              const stats = bestByGame.get(game.id);
              const tier = gameTiers[game.id] ?? 1;
              return (
                <div
                  key={game.id}
                  className="game-card"
                  style={{ borderLeft: `4px solid ${cat.color}` }}
                >
                  <div>
                    <div className="game-card-top">
                      <span className="game-cat-text" style={{ color: cat.color }}>
                        {cat.name}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="game-tier-text">Tier {tier}</span>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>
                          {game.durationLabel}
                        </span>
                      </div>
                    </div>

                    <div className="game-title-row">
                      <div className="game-icon-frame" style={{ borderColor: `${cat.color}44` }}>
                        {renderGameIcon(game.id, cat.color, 21)}
                      </div>
                      <div>
                        <div className="game-title">{game.title}</div>
                        <div className="game-focus">{game.cognitiveFocus}</div>
                      </div>
                    </div>

                    <p className="game-desc">{game.tagline}</p>
                  </div>

                  <div className="game-card-footer">
                    <div>
                      {stats ? (
                        <span>
                          Best: <strong style={{ color: cat.color }}>{stats.bestCpi}</strong> ({stats.plays}x)
                        </span>
                      ) : (
                        <span>Not played yet</span>
                      )}
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => onSelectGame(game)}>
                      <Play size={13} /> Play
                    </button>
                  </div>
                </div>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
};
