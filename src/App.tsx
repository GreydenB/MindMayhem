import { Daily } from './components/Daily';
import React, { useEffect, useMemo, useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { GameShell } from './components/GameShell';
import { GAMES, GAME_MAP } from './engine/categories';
import { mergeTiers } from './engine/tiers';
import { computeFcrProfile, sessionFcr, evaluateNextTier, DAY, utcDay } from './engine/scoring';
import { sound } from './engine/sound';
import {
  appendRecord,
  clearProgress,
  fetchCloudProfile,
  MissingProfile,
  fetchLeaderboard,
  getActiveUsername,
  loadProgress,
  mergeRecords,
  normalizeUsernameLocal,
  profileRequest,
  guestTraining,
  importLocal,
  resetCloudProfile,
  saveProgress,
  setActiveUsername,
} from './engine/storage';
import {
  CognitiveCategory,
  GameMeta,
  GameProps,
  GameSessionOutput,
  PlayRecord,
  UserProgress,
} from './types/game';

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

import { Parallax } from './play/Parallax';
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
  parallax: Parallax,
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

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    const loaded = guestTraining(loadProgress());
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

  const [day, setDay] = useState(utcDay);
  const profile = useMemo(() => computeFcrProfile(progress.records), [progress.records, day]);
  const latest = React.useRef(progress);
  latest.current = progress;
  function commit(next: UserProgress) {
    latest.current = next;
    sound.enabled = next.soundEnabled;
    saveProgress(next);
    setProgress(next);
  }
  useEffect(() => {
    const check = () => setDay(utcDay());
    const timer = setTimeout(check, Math.max(50, (day + 1) * DAY - Date.now() + 50));
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, [day]);
  const [retry, refresh] = React.useReducer((n) => n + 1, 0);
  useEffect(() => {
    window.addEventListener('online', refresh);
    return () => window.removeEventListener('online', refresh);
  }, []);
  useEffect(() => {
    const local = latest.current;
    const active = local.username;
    if (!active) {
      commit(guestTraining(loadProgress(null), day));
      setSyncStatus('local');
      return;
    }
    let cancelled = false;
    setSyncStatus('syncing');
    async function hydrate(user: string) {
      let cloud = await fetchCloudProfile(user, 'restore');
      if (cancelled) return;
      const known = new Set(cloud.records.map((r) => r.id));
      const pending = local.records.filter((r) => !r.synced && !known.has(r.id));
      const personal = pending.filter((r) => !r.proof);
      if (personal.length) await importLocal(user, personal);
      for (const record of pending.filter((r) => r.proof)) {
        await profileRequest(user, { record });
      }
      if (local.preferencesPending)
        await profileRequest(user, { action: 'preferences', preferences: local.preferences, untimed: local.untimed });
      if (pending.length || local.preferencesPending) cloud = await fetchCloudProfile(user);
      if (cancelled) return;
      const current = latest.current;
      if (current.username !== user) return;
      const cached = new Set(local.records.filter((r) => r.synced).map((r) => r.id));
      const newPlays = current.records.filter((r) => !cached.has(r.id));
      commit({
        ...cloud,
        records: mergeRecords(newPlays, cloud.records),
        gameTiers: mergeTiers(current.gameTiers, cloud.gameTiers),
        preferences: current.preferences !== local.preferences ? current.preferences : cloud.preferences,
        untimed: current.preferences !== local.preferences ? current.untimed : cloud.untimed,
        soundEnabled: current.soundEnabled !== local.soundEnabled ? current.soundEnabled : cloud.soundEnabled,
      });
      setSyncStatus('synced');
      setSyncError(null);
    }
    void hydrate(active).catch((error) => {
      if (cancelled) return;
      if (error instanceof MissingProfile) {
        setActiveUsername(null);
        commit(guestTraining(loadProgress(null)));
        setSyncStatus('local');
      } else setSyncStatus('offline');
    });
    return () => {
      cancelled = true;
    };
  }, [day, progress.username, retry]);

  const handleSignInUsername = async (raw: string) => {
    const norm = normalizeUsernameLocal(raw);
    if (!norm) throw new Error('Username must be 2–24 characters using letters, numbers, _ or -.');
    setSyncStatus('syncing');
    setSyncError(null);
    try {
      let cloud = await fetchCloudProfile(raw, progress.username ? undefined : 'transfer');
      const fresh = cloud.isNew;
      const carry = cloud.isNew && !progress.username;
      if (carry) {
        await importLocal(norm, progress.records);
        if (progress.preferences.length || progress.untimed)
          await profileRequest(norm, { action: 'preferences', preferences: progress.preferences, untimed: progress.untimed });
        if (!progress.soundEnabled) await profileRequest(norm, { action: 'sound', soundEnabled: false });
        cloud = await fetchCloudProfile(norm);
      }
      setActiveUsername(norm);
      const cached = fresh ? undefined : loadProgress(norm);
      commit({
        ...cloud,
        gameTiers: cached ? mergeTiers(cached.gameTiers, cloud.gameTiers) : cloud.gameTiers,
        records: cached
          ? mergeRecords(cached.records.filter((r) => !r.synced), cloud.records)
          : cloud.records,
      });
      setSyncStatus('synced');
    } catch (error) {
      setSyncStatus(progress.username ? 'offline' : 'local');
      throw error;
    }
  };

  const handleSignOutLocal = () => {
    setActiveUsername(null);
    commit(guestTraining(loadProgress(null)));
    setSyncStatus('local');
    setSyncError(null);
  };

  const toggleSound = () => {
    const soundEnabled = !progress.soundEnabled;
    commit({ ...progress, soundEnabled });
    if (soundEnabled) sound.click();
    if (progress.username)
      void profileRequest(progress.username, { action: 'sound', soundEnabled }).catch(() =>
        setSyncStatus('offline'),
      );
  };
  const savePreferences = async (focus: CognitiveCategory[], untimed: boolean) => {
    const user = progress.username;
    commit({ ...latest.current, preferences: focus, untimed, preferencesPending: !!user });
    if (!user) return;
    try {
      await profileRequest(user, { action: 'preferences', preferences: focus, untimed });
      if (latest.current.username === user) commit({ ...latest.current, preferencesPending: false });
    } catch {
      setSyncStatus('offline');
      throw new Error('Saved on this device. Reconnect to sync your preferences.');
    }
  };

  const handleRecordResult = (game: GameMeta, output: GameSessionOutput, tierPlayed: number) => {
    const { nextTier, delta } = evaluateNextTier(tierPlayed, output, game);
    const previous = latest.current.gameTiers[game.id] ?? 1;
    const proof = progress.username ? output.proof : undefined;
    const id = proof
      ? 'seed' in proof
        ? proof.seed
        : game.id + ':' + progress.username + ':' + proof.day
      : game.id + '-' + crypto.randomUUID();
    const rec: PlayRecord = {
      id,
      gameId: game.id,
      category: game.category,
      timestamp: Date.now(),
      rawScore: output.score,
      accuracy: output.accuracy,
      levelReached: output.levelReached,
      tierPlayed,
      avgResponseMs: output.avgResponseMs,
      summary: output.summary,
      completed: output.completed,
      fcr: 0,
      proof,
    };
    rec.fcr = sessionFcr(rec);
    const next = appendRecord(latest.current, rec, nextTier);
    commit(next);
    const user = next.username;
    if (user) {
      setSyncStatus('syncing');
      const save = proof ? profileRequest(user, { record: rec }) : importLocal(user, [rec]);
      void save
        .then((data) => {
          const current = latest.current;
          if (current.username !== user) return;
          commit({
            ...current,
            gameTiers: data?.nextTier
              ? mergeTiers(current.gameTiers, { [game.id]: data.nextTier })
              : current.gameTiers,
            records: current.records.map((r) =>
              r.id === rec.id ? { ...(data?.record ?? r), proof: undefined, synced: true } : r,
            ),
          });
          setSyncStatus('synced');
        })
        .catch(() => setSyncStatus('offline'));
    }
    const tierDelta: 0 | 1 = nextTier > previous ? delta : 0;
    return { record: rec, nextTier: next.gameTiers[game.id], tierDelta };
  };

  const handleResetProgress = () => {
    sound.click();
    commit({
      ...clearProgress(progress.username),
      training: progress.training,
      preferences: progress.preferences,
      untimed: progress.untimed,
    });
    if (progress.username) void resetCloudProfile(progress.username);
  };

  if (daily)
    return (
      <Daily
        games={GAME_COMPONENTS}
        progress={progress}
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
      gameRecords.length > 0 ? gameRecords.reduce((best, cur) => (cur.fcr > best.fcr ? cur : best)) : null;

    return (
      <GameShell
        progress={progress}
        game={game}
        Component={Component}
        currentTier={currentTier}
        overallFcr={profile.overallFcr}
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
      day={day}
      training={progress.training}
      preferences={progress.preferences}
      untimed={progress.untimed}
      savePreferences={savePreferences}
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
