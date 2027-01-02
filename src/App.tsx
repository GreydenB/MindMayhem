import { Daily } from './components/Daily';
import { appName } from './brand';
import React, { useEffect, useMemo, useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { GameShell } from './components/GameShell';
import { GAMES, GAME_MAP } from './engine/categories';
import { mergeTiers } from './engine/tiers';
import { computeFcrProfile, sessionFcr, evaluateNextTier, DAY, utcDay } from './engine/scoring';
import { sound } from './engine/sound';
import { accountRequest, type Authenticate } from './engine/account';
import { registry } from './play/registry';
import type { AvatarId } from './engine/avatars';
import {
  appendRecord,
  clearProgress,
  fetchCloudProfile,
  MissingProfile,
  ExpiredProof,
  ImportLimit,
  fetchLeaderboard,
  ACTIVE_USER_KEY,
  loadProgress,
  mergeRecords,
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
  const [checking, setChecking] = useState(true);
  const transfer = React.useRef<string | null>(null);
  const [daily, setDaily] = useState(() => new URLSearchParams(window.location.search).has('daily'));
  // A link can open the briefing by title without changing a game's saved progress ID.
  const [activeGameId, setActiveGameId] = useState<string | null>(() => {
    const title = new URLSearchParams(window.location.search).get('play');
    return GAMES.find((g) => g.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') === title)?.id ?? null;
  });
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'offline'>('local');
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
  function returnToGuest() {
    setActiveUsername(null);
    transfer.current = null;
    commit(guestTraining(loadProgress(null)));
    setSyncStatus('local');
    setSyncError(null);
  }
  useEffect(() => {
    let cancelled = false;
    // Verify the cookie before displaying a cached player profile.
    void accountRequest().then(user => {
      if (cancelled) return;
      setActiveUsername(user);
      if (user) commit(loadProgress(user));
    }).catch(() => {
      if (!cancelled) setSyncError('Could not check your account. Playing as a guest.');
    }).finally(() => {
      if (!cancelled) setChecking(false);
    });
    const changed = (event: StorageEvent) => {
      if (event.key === ACTIVE_USER_KEY && event.newValue !== latest.current.username) location.reload();
    };
    const expired = () => {
      if (!latest.current.username) return;
      returnToGuest();
      setSyncError('Your session ended. Sign in again to sync your progress.');
    };
    window.addEventListener('storage', changed);
    window.addEventListener('forethought:session-expired', expired);
    return () => {
      cancelled = true;
      window.removeEventListener('storage', changed);
      window.removeEventListener('forethought:session-expired', expired);
    };
  }, []);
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
      const registering = transfer.current === user;
      if (registering) {
        await profileRequest(user, { action: 'preferences', preferences: local.preferences, untimed: local.untimed });
        if (!local.soundEnabled) await profileRequest(user, { action: 'sound', soundEnabled: false });
      }
      let cloud = await fetchCloudProfile(user, registering);
      if (cancelled) return;
      transfer.current = null;
      const known = new Set(cloud.records.map((r) => r.id));
      const pending = local.records.filter((r) => !r.synced && !known.has(r.id));
      const personal = pending.filter((r) => !r.proof);
      let limited = false;
      for (const record of pending.filter((r) => r.proof)) {
        try {
          await profileRequest(user, { record });
        } catch (error) {
          if (!(error instanceof ExpiredProof)) throw error;
          // Offline runs from an older release or an expired session can
          // still be retained as personal history.
          personal.push(record);
        }
      }
      if (personal.length) {
        try {
          await importLocal(user, personal);
        } catch (error) {
          if (!(error instanceof ImportLimit)) throw error;
          limited = true;
        }
      }
      if (!registering && local.preferencesPending)
        await profileRequest(user, { action: 'preferences', preferences: local.preferences, untimed: local.untimed });
      if (pending.length || (!registering && local.preferencesPending)) cloud = await fetchCloudProfile(user);
      if (cancelled) return;
      const current = latest.current;
      if (current.username !== user) return;
      const cached = new Set(local.records.filter((r) => r.synced).map((r) => r.id));
      const newPlays = current.records.filter((r) => !cached.has(r.id));
      commit({
        ...cloud,
        records: mergeRecords(newPlays, cloud.records),
        gameTiers: cloud.gameTiers,
        preferences: current.preferences !== local.preferences ? current.preferences : cloud.preferences,
        untimed: current.preferences !== local.preferences ? current.untimed : cloud.untimed,
        soundEnabled: current.soundEnabled !== local.soundEnabled ? current.soundEnabled : cloud.soundEnabled,
        avatar: current.avatar !== local.avatar ? current.avatar : cloud.avatar,
      });
      setSyncStatus(limited ? 'offline' : 'synced');
      setSyncError(limited ? 'Import limit reached. Some personal games are saved only on this device.' : null);
    }
    void hydrate(active).catch((error) => {
      if (cancelled || latest.current.username !== active) return;
      if (error instanceof MissingProfile) {
        returnToGuest();
      } else setSyncStatus('offline');
    });
    return () => {
      cancelled = true;
    };
  }, [day, progress.username, retry]);

  const signIn: Authenticate = async credentials => {
    const user = await accountRequest(credentials.action === 'register'
      ? { ...credentials, avatar: progress.avatar }
      : credentials);
    if (!user) throw Error('Please sign in again.');
    setActiveUsername(user);
    setSyncError(null);
    setSyncStatus('syncing');
    transfer.current = credentials.action === 'register' ? user : null;
    commit(transfer.current ? {
      ...progress, username: user, displayName: user, preferencesPending: true, gameTiers: {},
      records: progress.records.map(r => ({ ...r, synced: false })),
    } : loadProgress(user));
  };

  const signOut = async () => {
    await accountRequest({ action: 'logout' });
    returnToGuest();
  };

  const saveAvatar = async (avatar: AvatarId) => {
    const user = latest.current.username;
    if (user) await profileRequest(user, { action: 'avatar', avatar });
    if (latest.current.username === user) commit({ ...latest.current, avatar });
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
    const proof = progress.username ? output.proof : undefined;
    const adjusted = proof && 'seed' in proof && (proof.untimed || proof.reduced);
    const tiers = adjusted ? latest.current.practiceTiers : latest.current.gameTiers;
    const previous = tiers?.[game.id] ?? 1;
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
            practiceTiers: data?.ranked === false && data.nextTier
              ? mergeTiers(current.practiceTiers ?? {}, { [game.id]: data.nextTier })
              : current.practiceTiers,
            gameTiers: data?.ranked && data.nextTier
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
    if (user && !proof) return { record: rec, nextTier: tierPlayed, tierDelta: 0 as const };
    const tierDelta: 0 | 1 = nextTier > previous ? delta : 0;
    return { record: rec, nextTier: Math.max(previous, nextTier), tierDelta };
  };

  const handleResetProgress = () => {
    sound.click();
    commit({
      ...clearProgress(progress.username),
      avatar: progress.avatar,
      training: progress.training,
      preferences: progress.preferences,
      untimed: progress.untimed,
    });
    if (progress.username) void resetCloudProfile(progress.username);
  };

  if (checking) return <main className="five" role="status">Opening {appName}…</main>;
  if (daily)
    return (
      <Daily
        games={GAME_COMPONENTS}
        progress={progress}
        key={progress.username}
        saveAvatar={saveAvatar}
        signIn={signIn}
        syncError={syncError}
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
  const visibleTiers = { ...progress.gameTiers };
  if (progress.username) {
    for (const [id, rules] of Object.entries(registry)) {
      if ((progress.untimed && (!rules.duration || rules.rounds)) ||
          (id === 'pack-and-fold' && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        visibleTiers[id] = progress.practiceTiers?.[id] ?? 1;
      }
    }
  }
  if (activeGameId && GAME_MAP[activeGameId] && GAME_COMPONENTS[activeGameId]) {
    const game = GAME_MAP[activeGameId];
    const Component = GAME_COMPONENTS[activeGameId];
    const currentTier = visibleTiers[game.id] ?? 1;
    const gameRecords = progress.records.filter((r) => r.gameId === game.id);
    const bestRecord =
      gameRecords.length > 0 ? gameRecords.reduce((best, cur) => (cur.fcr > best.fcr ? cur : best)) : null;

    return (
      <GameShell
        key={progress.username}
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
      gameTiers={visibleTiers}
      username={progress.username}
      displayName={progress.displayName}
      avatar={progress.avatar}
      saveAvatar={saveAvatar}
      syncStatus={syncStatus}
      syncError={syncError}
      soundEnabled={progress.soundEnabled}
      onToggleSound={toggleSound}
      onSelectGame={(g) => {
        sound.click();
        setActiveGameId(g.id);
      }}
      onResetProgress={handleResetProgress}
      signIn={signIn}
      signOut={signOut}
      onLoadLeaderboard={fetchLeaderboard}
    />
  );
}
