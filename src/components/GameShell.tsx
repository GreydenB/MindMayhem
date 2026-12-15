import React, { useState } from 'react';
import { preload } from 'react-dom';
import { Maximize, Minimize, ArrowLeft, ArrowUpRight, Play, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import { CATEGORY_MAP } from '../engine/categories';
import { Landscape } from './Landscape';
import '../scenes.css';
import '../games.css';
import { cpiToBrainQuotient, tierScoreTarget } from '../engine/scoring';
import { sound } from '../engine/sound';
import { GameMeta, GameProps, GameSessionOutput, PlayRecord } from '../types/game';

// Fetch timed visual cues during the briefing, before the first timer starts.
const timedSprites: Record<string, [string, string[]]> = {
  'marsh-hop': ['wildlife', ['frog', 'pad']],
  'polar-drift': ['wildlife', ['penguin', 'chick', 'fish']],
  'split-even': ['wildlife', ['bluebird', 'seed', 'canary']],
  'wake-memory': ['creatures', ['otter', 'beaver', 'frog', 'duck', 'turtle', 'swan', 'crab', 'salmon']],
  'pack-and-fold': ['pack', ['camera', 'sneaker', 'shirt', 'lotion', 'headphones', 'sunglasses', 'socks']],
  'sous-chef': ['kitchen', ['tomato', 'cheese', 'mushroom', 'pepper', 'egg', 'herb', 'onion', 'garlic']],
};

interface GameShellProps {
  game: GameMeta;
  Component: React.ComponentType<GameProps>;
  currentTier: number;
  bestRecord: PlayRecord | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRecordResult: (
    game: GameMeta,
    output: GameSessionOutput,
    tierPlayed: number
  ) => { record: PlayRecord; nextTier: number; tierDelta: -1 | 0 | 1 };
  onBack: () => void;
}

export const GameShell: React.FC<GameShellProps> = ({
  game,
  Component,
  currentTier,
  bestRecord,
  soundEnabled,
  onToggleSound,
  onRecordResult,
  onBack,
}) => {
  const [expanded, setExpanded] = useState(false);
  React.useEffect(() => {
    const update = () => setExpanded(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);
  const [phase, setPhase] = useState<'briefing' | 'playing' | 'results'>('briefing');
  const [runKey, setRunKey] = useState(0);
  const [activeRunTier, setActiveRunTier] = useState(currentTier);
  const [lastOutput, setLastOutput] = useState<GameSessionOutput | null>(null);
  const [lastRecord, setLastRecord] = useState<PlayRecord | null>(null);
  const [tierDelta, setTierDelta] = useState<-1 | 0 | 1>(0);
  const [newTier, setNewTier] = useState(currentTier);

  React.useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  const catMeta = CATEGORY_MAP[game.category];
  const displayTier = phase === 'playing' ? activeRunTier : currentTier;
  if (phase === 'briefing' && timedSprites[game.id]) {
    const [folder, names] = timedSprites[game.id];
    for (const name of names) preload(`/mini/${folder}/${name}.webp`, { as: 'image' });
  }

  const leave = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    onBack();
  };

  const handleStart = () => {
    sound.click();
    setActiveRunTier(currentTier);
    setRunKey((k) => k + 1);
    setPhase('playing');
  };

  const handleFinish = (output: GameSessionOutput) => {
    sound.complete();
    const res = onRecordResult(game, output, activeRunTier);
    setLastOutput(output);
    setLastRecord(res.record);
    setTierDelta(res.tierDelta);
    setNewTier(res.nextTier);
    setPhase('results');
  };

  return (
    <div className={`theater-page ${phase} game-${game.id}`}>
      <Landscape game={game.id} />
      <header className="play-header">
        <button className="back-link" aria-label="Back to Games" onClick={leave}><ArrowLeft /> <span>Games</span></button>
        <div className="play-title">
          <strong>{game.title}</strong>
          <span>{catMeta.name} <i /> Tier {displayTier}</span>
        </div>
        <div className="play-options">
          <button onClick={onToggleSound} aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}>
            {soundEnabled ? <Volume2/> : <VolumeX/>}
          </button>
          {document.fullscreenEnabled && <button aria-label={expanded ? 'Exit fullscreen' : 'Fullscreen'}
            onClick={() => {
              if (document.fullscreenElement) void document.exitFullscreen();
              else void document.documentElement.requestFullscreen().catch(() => {});
            }}>
            {expanded ? <Minimize/> : <Maximize/>}
          </button>}
        </div>
      </header>

      <main className="shell-wrap">
        {phase === 'briefing' && (
          <div className="field-guide">
            <div className="briefing-art">
              <img src={`/art/covers/${game.id}.webp`} alt="" />
              <div><div className="guide-category">{catMeta.name} · {game.durationLabel}</div>
                <h1>{game.title}</h1><p>{game.tagline}</p></div>
            </div>
            <div className="instructions">
              <div className="guide-category">{game.cognitiveFocus}</div>
              <h2>How to play</h2>
              <ol className="briefing-steps">
                {game.howToPlay.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>

              <div className="guide-controls">{game.controls}</div>
              <button className="btn btn-primary begin" onClick={handleStart}>
                <Play size={16} fill="currentColor" /> Start Tier {currentTier}
              </button>
              <small>Reach {Math.ceil(tierScoreTarget(game, currentTier))} points with at least 78% accuracy to unlock Tier {currentTier + 1}.</small>
            </div>
          </div>
        )}

        {phase === 'playing' && (
          <Component
            key={runKey}
            initialTier={activeRunTier}
            onFinish={handleFinish}
            onExit={() => setPhase('briefing')}
          />
        )}

        {phase === 'results' && lastOutput && lastRecord && (
          <div className="round-summary">
            <div className="briefing-box" style={{ textAlign: 'center' }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 6,
                  background: '#0c1220',
                  border: '1px solid #22c55e',
                  color: '#4ade80',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 12px',
                }}
              >
                <Trophy size={24} />
              </div>

              <h2 style={{ margin: '0 0 6px', fontSize: '1.55rem' }}>Round Complete</h2>
              <p style={{ color: '#cbd5e1', margin: '0 0 14px' }}>{lastOutput.summary}</p>

              {tierDelta !== 0 && (
                <div
                  className={`feedback-banner ${tierDelta > 0 ? 'feedback-good' : 'feedback-info'}`}
                  style={{ marginBottom: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <ArrowUpRight size={15} />
                  {tierDelta > 0
                    ? `Tier Up! Tier ${activeRunTier} → Tier ${newTier}`
                    : `Adjusted to Tier ${newTier}`}
                </div>
              )}

              <div className="stat-strip" style={{ marginBottom: 12 }}>
                <div className="stat-box">
                  <div className="stat-box-label">Game CPI</div>
                  <div className="stat-box-val" style={{ color: '#fbbf24' }}>
                    {lastRecord.cpi}
                  </div>
                </div>
                <div className="stat-box">
                  <div className="stat-box-label">Game BQ</div>
                  <div className="stat-box-val" style={{ color: '#93c5fd' }}>
                    {cpiToBrainQuotient(lastRecord.cpi)}
                  </div>
                </div>
                <div className="stat-box">
                  <div className="stat-box-label">Accuracy</div>
                  <div className="stat-box-val">{Math.round(lastOutput.accuracy * 100)}%</div>
                </div>
              </div>

              <div className="stat-strip" style={{ marginBottom: 18 }}>
                <div className="stat-box">
                  <div className="stat-box-label">Raw Score</div>
                  <div className="stat-box-val">{Math.round(lastOutput.score)}</div>
                </div>
                <div className="stat-box">
                  <div className="stat-box-label">Tier</div>
                  <div className="stat-box-val">
                    Tier {activeRunTier} → {newTier}
                  </div>
                </div>
                <div className="stat-box">
                  <div className="stat-box-label">
                    {lastOutput.avgResponseMs ? 'Avg Pace' : 'Personal Best'}
                  </div>
                  <div className="stat-box-val">
                    {lastOutput.avgResponseMs
                      ? `${Math.round(lastOutput.avgResponseMs)} ms`
                      : `${Math.max(lastRecord.cpi, bestRecord?.cpi ?? 0)}`}
                  </div>
                </div>
              </div>

              {lastOutput.metrics && lastOutput.metrics.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: 12,
                    marginBottom: 18,
                    fontSize: '0.82rem',
                    color: '#cbd5e1',
                  }}
                >
                  {lastOutput.metrics.map((m) => (
                    <span key={m.label}>
                      <span style={{ color: '#98a4b8' }}>{m.label}: </span>
                      <strong>{m.value}</strong>
                    </span>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={handleStart}>
                  <RotateCcw size={15} /> Play Tier {newTier}
                </button>
                <button className="btn btn-secondary" onClick={leave}>
                  Back to Games
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
