import { Daily } from './components/Daily';
import React, { useEffect, useMemo, useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { GameShell } from './components/GameShell';
import { GAMES, GAME_MAP } from './engine/categories';
import { computeBrainProfile, computeGameCpi, evaluateNextTier } from './engine/scoring';
import { sound } from './engine/sound';
import {
  appendRecord,
  clearProgress,
  fetchCloudProfile,
  fetchLeaderboard,
  getActiveUsername,
  loadProgress,
  normalizeUsernameLocal,
  pushCloudSync,
  resetCloudProfile,
  saveProgress,
  setActiveUsername,
} from './engine/storage';
import { GameMeta, GameProps, GameSessionOutput, PlayRecord, UserProgress } from './types/game';

// Logic (6)
import { Waterworks } from './play/Waterworks';
import { Shapesmith } from './play/Shapesmith';
import { OrderUp } from './play/OrderUp';
import { MessageMatch } from './play/MessageMatch';
import { Jester } from './play/Jester';
import { RuneForge } from './play/RuneForge';
import { Checkmate } from './play/Checkmate';

// Processing Speed (5)
import { TeaCups } from './play/TeaCups';
import { Alchemist } from './play/Alchemist';
import { SnapTwin } from './play/SnapTwin';
import { FoldedKingdom } from './games/speed/FoldedKingdom';
import { GalacticSurvey } from './play/GalacticSurvey';

// Memory (7)
import { WoodenMemory } from './play/WoodenMemory';
import { GhostTrail } from './play/GhostTrail';
import { TimeRift } from './play/TimeRift';
import { MemoryMatrix } from './games/memory/MemoryMatrix';
import { Sleight } from './play/Sleight';
import { AnatomyLab } from './play/AnatomyLab';
import { RollCall } from './play/RollCall';

// Awareness (6)
import { RaceLine } from './play/RaceLine';
import { CargoRelay } from './play/CargoRelay';
import { Summit } from './play/Summit';
import { Oddity } from './play/Oddity';
import { Equilibrium } from './play/Equilibrium';
import { PowerGrid } from './play/PowerGrid';

// Multitasking (5)
import { Janus } from './play/Janus';
import { Crosswire } from './play/Crosswire';
import { FlightControl } from './play/FlightControl';
import { BeaconRush } from './play/BeaconRush';
import { Wired } from './play/Wired';

import { Kiln } from './play/Kiln';
import { Wildframe } from './play/Wildframe';
import { Stormwatch } from './play/Stormwatch';
import { Expedition } from './play/Expedition';

const GAME_COMPONENTS: Record<string, React.ComponentType<GameProps>> = {
  'breaker-box': Waterworks,
  shapesmith: Shapesmith,
  'plot-line': OrderUp,
  'stray-dispatch': MessageMatch,
  'pirates-journey': Jester,
  reasonable: RuneForge,
  checkmate: Checkmate,
  kiln: Kiln,
  stormwatch: Stormwatch,
  wildframe: Wildframe,
  expedition: Expedition,

  'polar-drift': TeaCups,
  'wake-memory': Alchemist,
  'snap-twin': SnapTwin,
  'pack-and-fold': FoldedKingdom,
  'split-even': GalacticSurvey,

  'sous-chef': WoodenMemory,
  'marsh-hop': GhostTrail,
  'shadow-trail': TimeRift,
  'tricks-recall': MemoryMatrix,
  'bellhop-tally': Sleight,
  'low-tide': AnatomyLab,
  'roll-call': RollCall,

  vanguard: RaceLine,
  'pond-watch': CargoRelay,
  monolith: Summit,
  oddity: Oddity,
  'train-of-thought': Equilibrium,
  'steam-and-pour': PowerGrid,

  janus: Janus,
  crosswire: Crosswire,
  'split-axis': FlightControl,
  windward: BeaconRush,
  constellations: Wired,
};

function mergeRecords(a: PlayRecord[], b: PlayRecord[]): PlayRecord[] {
  const map = new Map<string, PlayRecord>();
  for (const r of a) map.set(r.id, r);
  for (const r of b) map.set(r.id, r);
  return Array.from(map.values()).sort((x, y) => x.timestamp - y.timestamp);
}

function mergeTiers(a: Record<string, number>, b: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = { ...a };
  for (const [k, v] of Object.entries(b)) {
    out[k] = Math.max(out[k] ?? 1, v);
  }
  return out;
}

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    const loaded = loadProgress();
    sound.enabled = loaded.soundEnabled;
    return loaded;
  });
  // A link can open the briefing by title without changing a game's saved progress ID.
  const [daily, setDaily] = useState(() => new URLSearchParams(window.location.search).has('daily'));
  const [activeGameId, setActiveGameId] = useState<string | null>(() => {
    const title = new URLSearchParams(window.location.search).get('play');
    return GAMES.find((g) => g.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === title)?.id ?? null;
  });
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'offline'>(() =>
    getActiveUsername() ? 'syncing' : 'local',
  );
  const [syncError, setSyncError] = useState<string | null>(null);

  const profile = useMemo(() => computeBrainProfile(progress.records), [progress.records]);

  // Hydrate active cloud username on initial load
  useEffect(() => {
    const active = progress.username;
    if (!active) {
      setSyncStatus('local');
      return;
    }
    let cancelled = false;
    setSyncStatus('syncing');
    fetchCloudProfile(active)
      .then((cloud) => {
        if (cancelled) return;
        const mergedRecords = mergeRecords(cloud.records, progress.records);
        const mergedTiers = mergeTiers(cloud.gameTiers, progress.gameTiers);
        const next: UserProgress = {
          ...progress,
          username: cloud.username,
          displayName: cloud.displayName,
          records: mergedRecords,
          gameTiers: mergedTiers,
        };
        saveProgress(next);
        setProgress(next);
        setSyncStatus('synced');
        setSyncError(null);
      })
      .catch(() => {
        if (cancelled) return;
        setSyncStatus('offline');
      });
    return () => {
      cancelled = true;
    };
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSignInUsername = async (rawUsername: string) => {
    const norm = normalizeUsernameLocal(rawUsername);
    if (!norm) {
      throw new Error('Username must be 2-24 chars (letters, numbers, _ or -).');
    }
    setSyncStatus('syncing');
    setSyncError(null);

    const cloud = await fetchCloudProfile(rawUsername);
    const guestProgress = progress.username === null ? progress : loadProgress(norm);

    // If claiming a brand new cloud profile from guest mode, carry guest plays into it
    const shouldCarryGuest = progress.username === null && cloud.isNew && guestProgress.records.length > 0;
    const mergedRecords = shouldCarryGuest
      ? mergeRecords(cloud.records, guestProgress.records)
      : mergeRecords(cloud.records, loadProgress(norm).records);
    const mergedTiers = shouldCarryGuest
      ? mergeTiers(cloud.gameTiers, guestProgress.gameTiers)
      : mergeTiers(cloud.gameTiers, loadProgress(norm).gameTiers);

    const next: UserProgress = {
      username: cloud.username,
      displayName: cloud.displayName,
      records: mergedRecords,
      gameTiers: mergedTiers,
      soundEnabled: progress.soundEnabled,
      dailyGoal: progress.dailyGoal,
    };

    setActiveUsername(cloud.username);
    saveProgress(next);
    setProgress(next);

    if (shouldCarryGuest) {
      const mergedProfile = computeBrainProfile(next.records);
      await pushCloudSync(next, mergedProfile, undefined, next.records);
    }
    setSyncStatus('synced');
  };

  const handleSignOutLocal = () => {
    setActiveUsername(null);
    const guest = loadProgress(null);
    setProgress(guest);
    setSyncStatus('local');
    setSyncError(null);
  };

  const toggleSound = () => {
    const nextEnabled = !progress.soundEnabled;
    sound.enabled = nextEnabled;
    if (nextEnabled) sound.click();
    const next = { ...progress, soundEnabled: nextEnabled };
    saveProgress(next);
    setProgress(next);
    if (next.username) {
      void pushCloudSync(next, profile);
    }
  };

  const handleRecordResult = (game: GameMeta, output: GameSessionOutput, tierPlayed: number) => {
    const cpi = computeGameCpi(output, game, tierPlayed);
    const { nextTier, delta } = evaluateNextTier(tierPlayed, output, game);
    const rec: PlayRecord = {
      id: `${game.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      gameId: game.id,
      category: game.category,
      timestamp: Date.now(),
      rawScore: output.score,
      cpi,
      accuracy: output.accuracy,
      levelReached: output.levelReached,
      tierPlayed,
      avgResponseMs: output.avgResponseMs,
      summary: output.summary,
    };
    const nextProgress = appendRecord(progress, rec, nextTier);
    setProgress(nextProgress);

    if (nextProgress.username) {
      setSyncStatus('syncing');
      const nextBrainProfile = computeBrainProfile(nextProgress.records);
      void pushCloudSync(nextProgress, nextBrainProfile, rec).then((ok) => {
        setSyncStatus(ok ? 'synced' : 'offline');
      });
    }

    return { record: rec, nextTier, tierDelta: delta };
  };

  const handleResetProgress = () => {
    sound.click();
    const cleared = clearProgress(progress.username);
    setProgress(cleared);
    if (progress.username) {
      void resetCloudProfile(progress.username);
    }
  };

  if (daily)
    return (
      <Daily
        games={GAME_COMPONENTS}
        gameTiers={progress.gameTiers}
        username={progress.username}
        signIn={handleSignInUsername}
        sound={progress.soundEnabled}
        toggleSound={toggleSound}
        back={() => {
          const url = new URL(location.href);
          url.searchParams.delete('daily');
          window.history.replaceState(window.history.state, '', url);
          setDaily(false);
        }}
      />
    );
  if (activeGameId && GAME_MAP[activeGameId] && GAME_COMPONENTS[activeGameId]) {
    const game = GAME_MAP[activeGameId];
    const Component = GAME_COMPONENTS[activeGameId];
    const currentTier = progress.gameTiers[game.id] ?? 1;
    const gameRecords = progress.records.filter((r) => r.gameId === game.id);
    const bestRecord =
      gameRecords.length > 0 ? gameRecords.reduce((best, cur) => (cur.cpi > best.cpi ? cur : best)) : null;

    return (
      <GameShell
        player={progress.username ?? undefined}
        game={game}
        Component={Component}
        currentTier={currentTier}
        bestRecord={bestRecord}
        soundEnabled={progress.soundEnabled}
        onToggleSound={toggleSound}
        onRecordResult={handleRecordResult}
        onBack={() => {
          const url = new URL(window.location.href);
          if (url.searchParams.has('play')) {
            url.searchParams.delete('play');
            window.history.replaceState(window.history.state, '', url);
          }
          setActiveGameId(null);
        }}
      />
    );
  }

  return (
    <Dashboard
      onDaily={() => {
        const url = new URL(location.href);
        url.searchParams.set('daily', '');
        window.history.replaceState(window.history.state, '', url);
        setDaily(true);
        window.scrollTo(0, 0);
      }}
      profile={profile}
      records={progress.records}
      gameTiers={progress.gameTiers}
      username={progress.username}
      displayName={progress.displayName}
      syncStatus={syncStatus}
      syncError={syncError}
      soundEnabled={progress.soundEnabled}
      onToggleSound={toggleSound}
      onSelectGame={(g) => {
        sound.click();
        setActiveGameId(g.id);
      }}
      onResetProgress={handleResetProgress}
      onSignInUsername={handleSignInUsername}
      onSignOutLocal={handleSignOutLocal}
      onLoadLeaderboard={fetchLeaderboard}
    />
  );
}
