import React, { useState } from 'react';
import { preload } from 'react-dom';
import { ArrowLeft, ArrowUpRight, Play, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import { CATEGORY_MAP } from '../engine/categories';
import { renderGameIcon } from '../engine/gameIcons';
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
    for (const name of names) preload(`/art/${folder}/${name}.webp`, { as: 'image' });
  }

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
    <div className="theater-page">
      {/* Focused Game Top Bar */}
      <header className="theater-topbar">
        <div className="theater-topbar-inner">
          <div className="theater-heading">
            <button className="nav-btn" onClick={onBack}>
              <ArrowLeft size={15} /> Back to Games
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {renderGameIcon(game.id, catMeta.color, 20)}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    className="game-cat-text"
                    style={{ color: catMeta.color, fontSize: '0.68rem' }}
                  >
                    {catMeta.name}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: '#cbd5e1' }}>
                    · Tier {displayTier} • {game.durationLabel}
                  </span>
                </div>
                <div style={{ fontSize: '1.08rem', fontWeight: 800, color: '#ffffff' }}>
                  {game.title}
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {bestRecord && (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.78rem',
                  color: '#93c5fd',
                  fontWeight: 700,
                }}
              >
                Best CPI: {bestRecord.cpi}
              </span>
            )}
            <button
              className="nav-btn"
              onClick={onToggleSound}
              title={soundEnabled ? 'Mute sound' : 'Enable sound'}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
          </div>
        </div>
      </header>

      <div className="shell-wrap">
        {phase === 'briefing' && (
          <div className="briefing-box briefing">
            <div className="briefing-art">
              <img src={`/art/covers/${game.id}.webp`} alt="" />
              <h1>{game.title}</h1>
            </div>
            <div className="instructions">
              <div className="game-cat-text" style={{ color: catMeta.color }}>
                {catMeta.name} · {game.cognitiveFocus}
              </div>
              <p style={{ color: '#cbd5e1', margin: '0 0 12px' }}>{game.tagline}</p>

              <ol className="briefing-steps">
                {game.howToPlay.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>

              <div
                style={{
                  background: '#0c1220',
                  border: '1px solid #253047',
                  borderRadius: 4,
                  padding: '10px 14px',
                  fontSize: '0.84rem',
                  color: '#cbd5e1',
                  marginBottom: 20,
                }}
              >
                <div>
                  <strong style={{ color: '#ffffff', marginRight: 8 }}>Controls</strong> {game.controls}
                </div>
                <div style={{ marginTop: 4, fontSize: '0.78rem', color: '#98a4b8' }}>
                  Reach {Math.ceil(tierScoreTarget(game, currentTier))} points with at least 78% accuracy to unlock Tier {currentTier + 1}.
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={handleStart}>
                  <Play size={16} fill="currentColor" /> Start Tier {currentTier}
                </button>
                <button className="btn btn-secondary" onClick={onBack}>
                  Back to Games
                </button>
              </div>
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
          <div className="game-stage">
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
                <button className="btn btn-secondary" onClick={onBack}>
                  Back to Games
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
