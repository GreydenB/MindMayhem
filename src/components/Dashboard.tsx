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
  const [selectedCategory, setSelectedCategory] = useState<CognitiveCategory | 'all'>('all');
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
      if (selectedCategory !== 'all' && g.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.cognitiveFocus.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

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
    <div className="app-container">
      <header className="topbar">
        <div className="brand">
          <div className="brand-logo">
            <Brain size={22} />
          </div>
          <div>
            <div className="brand-title">MindMayhem</div>
            <div className="brand-sub">
              Cognitive Training Bench • 31 Adaptive Exercises Across 5 Active Domains
            </div>
          </div>
        </div>

        <div className="topbar-actions" style={{ flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary btn-sm"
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
                <Cloud size={13} color="#6fb98f" />
              ) : syncStatus === 'offline' ? (
                <CloudOff size={13} color="#e07a5f" />
              ) : null)}
          </button>

          <button className="btn btn-secondary btn-sm" onClick={openLeaderboard}>
            <Trophy size={14} color="#d4a359" /> Leaderboard
          </button>

          <button
            className="btn btn-secondary btn-sm"
            onClick={onToggleSound}
            title={soundEnabled ? 'Sound On' : 'Sound Muted'}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            {soundEnabled ? 'Audio On' : 'Muted'}
          </button>

          {!confirmReset ? (
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setConfirmReset(true)}
              disabled={records.length === 0}
            >
              <RotateCcw size={14} /> Reset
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
                Confirm Reset
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Username Sign-In / Switcher Panel */}
      {(accountOpen || !username) && (
        <div
          className="card"
          style={{
            marginBottom: 18,
            padding: '14px 18px',
            borderLeft: '3px solid var(--teal)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
              {username ? `Signed in as @${username}` : 'Claim a Username to Sync Across Devices'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {username
                ? 'Type any username to switch profiles or create a new friend account (no password needed).'
                : 'Enter a handle (2-24 chars) to save your Brain Quotient, Mastery Tiers, and join the Friends Leaderboard.'}
            </div>
            {(accountErr || syncError) && (
              <div style={{ fontSize: '0.78rem', color: '#e79e9e', marginTop: 4 }}>
                {accountErr ?? syncError}
              </div>
            )}
          </div>

          <form onSubmit={submitUsername} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="e.g. greyden"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-strong)',
                borderRadius: 4,
                padding: '7px 11px',
                color: 'var(--text)',
                fontSize: '0.85rem',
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
        <div className="card" style={{ marginBottom: 20, borderTop: '2px solid var(--primary)' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Trophy size={18} color="#d4a359" />
              <strong>Friends Leaderboard</strong>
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
                  <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', textAlign: 'left' }}>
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
                          background: isMe ? 'rgba(212, 163, 89, 0.08)' : 'transparent',
                        }}
                      >
                        <td style={{ padding: '8px 6px', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                          {idx + 1}
                        </td>
                        <td style={{ padding: '8px 6px', fontWeight: 700 }}>
                          @{row.displayName || row.username}
                          {isMe && (
                            <span style={{ marginLeft: 6, fontSize: '0.72rem', color: 'var(--primary)' }}>
                              (You)
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '8px 6px', fontFamily: 'var(--font-mono)', fontWeight: 800 }}>
                          {row.brainQuotient ?? '—'}
                        </td>
                        <td style={{ padding: '8px 6px', fontFamily: 'var(--font-mono)', color: 'var(--teal)' }}>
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

      <section className="hero-grid">
        <div className="card iq-panel">
          <div>
            <div className="iq-header">
              <div>
                <div className="iq-badge">Brain Quotient (BQ) • Adaptive Index</div>
                <div className="iq-score-row" style={{ marginTop: 12 }}>
                  <div className="iq-big">
                    {profile.brainQuotient !== null ? profile.brainQuotient : '—'}
                  </div>
                  <div className="cpi-pill">
                    CPI: {profile.overallCpi !== null ? profile.overallCpi : 'Play to calibrate'} / 2000
                  </div>
                </div>
                <div style={{ marginTop: 8, color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                  Standing: <strong style={{ color: 'var(--text)' }}>{profile.tierLabel}</strong> •{' '}
                  {profile.ratedCategories}/{activeCategoryCount} domains measured
                </div>
              </div>

              <button className="btn btn-primary" onClick={() => onSelectGame(recommendedGame)}>
                <Sparkles size={15} /> Next Exercise: {recommendedGame.title}
              </button>
            </div>
          </div>

          <div className="stat-strip">
            <div className="stat-box">
              <div className="stat-box-label">Sessions</div>
              <div className="stat-box-val">{profile.totalPlays}</div>
            </div>
            <div className="stat-box">
              <div className="stat-box-label">Today</div>
              <div className="stat-box-val">{profile.todayPlays} / 5</div>
            </div>
            <div className="stat-box">
              <div className="stat-box-label">Streak</div>
              <div className="stat-box-val" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Flame size={15} color="#d4a359" /> {profile.streakDays}d
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              marginBottom: 4,
            }}
          >
            7-Domain Cognitive Profile
          </div>
          <RadarChart categories={profile.categories} />
        </div>
      </section>

      <section className="cat-scores-list">
        {CATEGORIES.map((cat) => {
          const sum = profile.categories[cat.id];
          const isSelected = selectedCategory === cat.id;
          const pct = sum.cpi ? Math.min(100, Math.round((sum.cpi / 2000) * 100)) : 0;
          return (
            <button
              key={cat.id}
              className={`cat-score-chip ${isSelected ? 'active' : ''}`}
              style={{ borderLeft: `3px solid ${cat.color}` }}
              onClick={() => setSelectedCategory(isSelected ? 'all' : cat.id)}
            >
              <div className="cat-chip-top">
                <span style={{ color: cat.color }}>{cat.name}</span>
                {cat.phase === 'upcoming' ? (
                  <Lock size={13} color="#666b76" />
                ) : (
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {sum.uniqueGamesPlayed}/{sum.totalGames}
                  </span>
                )}
              </div>
              <div className="cat-chip-cpi">
                {cat.phase === 'upcoming' ? 'Phase 2' : sum.cpi ?? '—'}
              </div>
              <div className="cat-bar-track">
                <div className="cat-bar-fill" style={{ width: `${pct}%`, background: cat.color }} />
              </div>
            </button>
          );
        })}
      </section>

      <div className="filter-row">
        <div className="tabs">
          <button
            className={`tab-pill ${selectedCategory === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedCategory('all')}
          >
            All ({GAMES.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = GAMES.filter((g) => g.category === cat.id).length;
            return (
              <button
                key={cat.id}
                className={`tab-pill ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.name} {cat.phase === 'active' ? `(${count})` : '(Soon)'}
              </button>
            );
          })}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-strong)',
            borderRadius: 4,
            padding: '6px 11px',
          }}
        >
          <Search size={14} color="#9b9fa8" />
          <input
            type="text"
            placeholder="Filter exercises..."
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

      {(selectedCategory === 'math' || selectedCategory === 'language') && (
        <div className="card" style={{ textAlign: 'center', padding: 36 }}>
          <Lock size={26} color={CATEGORY_MAP[selectedCategory].color} style={{ marginBottom: 8 }} />
          <h3 style={{ margin: '0 0 6px' }}>
            {CATEGORY_MAP[selectedCategory].name} Suite — Phase 2
          </h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: 520, margin: '0 auto' }}>
            {CATEGORY_MAP[selectedCategory].description} Ready to be added alongside your active
            domains whenever you'd like.
          </p>
        </div>
      )}

      {selectedCategory !== 'math' && selectedCategory !== 'language' && (
        <section className="games-grid">
          {filteredGames.map((game) => {
            const cat = CATEGORY_MAP[game.category];
            const stats = bestByGame.get(game.id);
            const tier = gameTiers[game.id] ?? 1;
            return (
              <div
                key={game.id}
                className="game-card"
                style={{ borderTop: `2px solid ${cat.color}` }}
              >
                <div>
                  <div className="game-card-top">
                    <span
                      className="game-cat-tag"
                      style={{ background: cat.accentBg, color: cat.color }}
                    >
                      {cat.name}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span className="tier-pill">T{tier}/10</span>
                      <span style={{ fontSize: '0.74rem', color: 'var(--text-dim)' }}>
                        {game.durationLabel}
                      </span>
                    </div>
                  </div>
                  <div className="game-title">{game.title}</div>
                  <div className="game-focus">{game.cognitiveFocus}</div>
                  <p className="game-desc">{game.tagline}</p>
                </div>

                <div className="game-card-footer">
                  <div>
                    {stats ? (
                      <span>
                        Best: <strong style={{ color: cat.color }}>{stats.bestCpi}</strong> ({stats.plays}x)
                      </span>
                    ) : (
                      <span>Untested</span>
                    )}
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => onSelectGame(game)}>
                    <Play size={13} /> Run
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};
