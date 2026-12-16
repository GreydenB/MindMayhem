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

// Reasoning (6)
import { FuseClues } from './games/reasoning/FuseClues';
import { Masterpiece } from './games/reasoning/Masterpiece';
import { OrganicOrder } from './games/reasoning/OrganicOrder';
import { PetDetective } from './games/reasoning/PetDetective';
import { PiratePassage } from './games/reasoning/PiratePassage';
import { RuledOut } from './games/reasoning/RuledOut';

// Speed (5)
import { PenguinRally } from './games/speed/PenguinRally';
import { RiverRanger } from './games/speed/RiverRanger';
import { SpeedMatch } from './games/speed/SpeedMatch';
import { FoldedKingdom } from './games/speed/FoldedKingdom';
import { SplittingSeeds } from './games/speed/SplittingSeeds';

// Memory (7)
import { CognitionKitchen } from './games/memory/CognitionKitchen';
import { FollowThatFrog } from './games/memory/FollowThatFrog';
import { MemoryMatch } from './games/memory/MemoryMatch';
import { MemoryMatrix } from './games/memory/MemoryMatrix';
import { MemoryServes } from './games/memory/MemoryServes';
import { TidalTreasures } from './games/memory/TidalTreasures';
import { WhatsMyName } from './games/memory/WhatsMyName';

// Attention (6)
import { LostInMigration } from './games/attention/LostInMigration';
import { PlayingKoi } from './games/attention/PlayingKoi';
import { Skyrise } from './games/attention/Skyrise';
import { StarSearch } from './games/attention/StarSearch';
import { TrainOfThought } from './games/attention/TrainOfThought';
import { TroubleBrewing } from './games/attention/TroubleBrewing';

// Flexibility (5)
import { BrainShift } from './games/flexibility/BrainShift';
import { ColorMatch } from './games/flexibility/ColorMatch';
import { Disillusion } from './games/flexibility/Disillusion';
import { EvenFlow } from './games/flexibility/EvenFlow';
import { SpaceTrace } from './games/flexibility/SpaceTrace';

const GAME_COMPONENTS: Record<string, React.ComponentType<GameProps>> = {
  'breaker-box': FuseClues,
  shapesmith: Masterpiece,
  'plot-line': OrganicOrder,
  'stray-dispatch': PetDetective,
  'pirates-journey': PiratePassage,
  reasonable: RuledOut,

  'polar-drift': PenguinRally,
  'wake-memory': RiverRanger,
  'snap-twin': SpeedMatch,
  'pack-and-fold': FoldedKingdom,
  'split-even': SplittingSeeds,

  'sous-chef': CognitionKitchen,
  'marsh-hop': FollowThatFrog,
  'shadow-trail': MemoryMatch,
  'tricks-recall': MemoryMatrix,
  'bellhop-tally': MemoryServes,
  'low-tide': TidalTreasures,
  'roll-call': WhatsMyName,

  vanguard: LostInMigration,
  'pond-watch': PlayingKoi,
  monolith: Skyrise,
  oddity: StarSearch,
  'train-of-thought': TrainOfThought,
  'steam-and-pour': TroubleBrewing,

  janus: BrainShift,
  crosswire: ColorMatch,
  'split-axis': Disillusion,
  windward: EvenFlow,
  constellations: SpaceTrace,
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
  const [activeGameId, setActiveGameId] = useState<string | null>(() => {
    const title = new URLSearchParams(window.location.search).get('play');
    return GAMES.find(g => g.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === title)?.id ?? null;
  });
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'offline'>(() =>
    getActiveUsername() ? 'syncing' : 'local'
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

  const handleRecordResult = (
    game: GameMeta,
    output: GameSessionOutput,
    tierPlayed: number
  ) => {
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

  if (activeGameId && GAME_MAP[activeGameId] && GAME_COMPONENTS[activeGameId]) {
    const game = GAME_MAP[activeGameId];
    const Component = GAME_COMPONENTS[activeGameId];
    const currentTier = progress.gameTiers[game.id] ?? 1;
    const gameRecords = progress.records.filter((r) => r.gameId === game.id);
    const bestRecord =
      gameRecords.length > 0
        ? gameRecords.reduce((best, cur) => (cur.cpi > best.cpi ? cur : best))
        : null;

    return (
      <GameShell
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
