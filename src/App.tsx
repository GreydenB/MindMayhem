import React, { useMemo, useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { GameShell } from './components/GameShell';
import { GAME_MAP } from './engine/categories';
import { computeBrainProfile, computeGameCpi, evaluateNextTier } from './engine/scoring';
import { sound } from './engine/sound';
import { appendRecord, clearProgress, loadProgress, saveProgress } from './engine/storage';
import { GameMeta, GameProps, GameSessionOutput, PlayRecord } from './types/game';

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
import { SpeedPack } from './games/speed/SpeedPack';
import { SplittingSeeds } from './games/speed/SplittingSeeds';

// Memory (8)
import { CognitionKitchen } from './games/memory/CognitionKitchen';
import { FollowThatFrog } from './games/memory/FollowThatFrog';
import { MemoryMatch } from './games/memory/MemoryMatch';
import { MemoryMatrix } from './games/memory/MemoryMatrix';
import { MemoryServes } from './games/memory/MemoryServes';
import { PinballRecall } from './games/memory/PinballRecall';
import { TidalTreasures } from './games/memory/TidalTreasures';
import { WhatsMyName } from './games/memory/WhatsMyName';

// Attention (7)
import { FeelingTheBeat } from './games/attention/FeelingTheBeat';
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
  'fuse-clues': FuseClues,
  masterpiece: Masterpiece,
  'organic-order': OrganicOrder,
  'pet-detective': PetDetective,
  'pirate-passage': PiratePassage,
  'ruled-out': RuledOut,

  'penguin-rally': PenguinRally,
  'river-ranger': RiverRanger,
  'speed-match': SpeedMatch,
  'speed-pack': SpeedPack,
  'splitting-seeds': SplittingSeeds,

  'cognition-kitchen': CognitionKitchen,
  'follow-that-frog': FollowThatFrog,
  'memory-match': MemoryMatch,
  'memory-matrix': MemoryMatrix,
  'memory-serves': MemoryServes,
  'pinball-recall': PinballRecall,
  'tidal-treasures': TidalTreasures,
  'whats-my-name': WhatsMyName,

  'feeling-the-beat': FeelingTheBeat,
  'lost-in-migration': LostInMigration,
  'playing-koi': PlayingKoi,
  skyrise: Skyrise,
  'star-search': StarSearch,
  'train-of-thought': TrainOfThought,
  'trouble-brewing': TroubleBrewing,

  'brain-shift': BrainShift,
  'color-match': ColorMatch,
  disillusion: Disillusion,
  'even-flow': EvenFlow,
  'space-trace': SpaceTrace,
};

export default function App() {
  const [progress, setProgress] = useState(() => {
    const loaded = loadProgress();
    sound.enabled = loaded.soundEnabled;
    return loaded;
  });
  const [activeGameId, setActiveGameId] = useState<string | null>(null);

  const profile = useMemo(() => computeBrainProfile(progress.records), [progress.records]);

  const toggleSound = () => {
    const nextEnabled = !progress.soundEnabled;
    sound.enabled = nextEnabled;
    if (nextEnabled) sound.click();
    const next = { ...progress, soundEnabled: nextEnabled };
    saveProgress(next);
    setProgress(next);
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
    setProgress((prev) => appendRecord(prev, rec, nextTier));
    return { record: rec, nextTier, tierDelta: delta };
  };

  const handleResetProgress = () => {
    sound.click();
    setProgress(clearProgress());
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
        onBack={() => setActiveGameId(null)}
      />
    );
  }

  return (
    <Dashboard
      profile={profile}
      records={progress.records}
      gameTiers={progress.gameTiers}
      soundEnabled={progress.soundEnabled}
      onToggleSound={toggleSound}
      onSelectGame={(g) => {
        sound.click();
        setActiveGameId(g.id);
      }}
      onResetProgress={handleResetProgress}
    />
  );
}
