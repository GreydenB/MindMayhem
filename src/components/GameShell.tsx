import React, { useState } from 'react';
import { ArrowLeft, ArrowUpRight, Play, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import { CATEGORY_MAP } from '../engine/categories';
import { cpiToBrainQuotient } from '../engine/scoring';
import { sound } from '../engine/sound';
import { GameMeta, GameProps, GameSessionOutput, PlayRecord } from '../types/game';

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

  const catMeta = CATEGORY_MAP[game.category];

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
    <div className="shell-wrap">
      <div className="shell-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-secondary btn-sm" onClick={onBack}>
            <ArrowLeft size={15} /> Hub
          </button>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                className="game-cat-tag"
                style={{ background: catMeta.accentBg, color: catMeta.color }}
              >
                {catMeta.name}
              </span>
              <span className="tier-pill">Tier {phase === 'playing' ? activeRunTier : currentTier}/10</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {game.durationLabel}
              </span>
            </div>
            <h2 style={{ margin: '3px 0 0', fontSize: '1.2rem', letterSpacing: '-0.01em' }}>
              {game.title}
            </h2>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {bestRecord && (
            <div className="cpi-pill" style={{ fontSize: '0.78rem' }}>
              Best CPI: {bestRecord.cpi}
            </div>
          )}
          <button
            className="btn btn-secondary btn-sm"
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute sound' : 'Enable sound'}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>
      </div>

      {phase === 'briefing' && (
        <div className="game-stage">
          <div className="briefing-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span
                className="game-cat-tag"
                style={{ background: catMeta.accentBg, color: catMeta.color }}
              >
                {game.cognitiveFocus}
              </span>
              <span className="tier-pill">
                Active Mastery: Tier {currentTier} / 10
              </span>
            </div>

            <h1 style={{ margin: '10px 0 6px', fontSize: '1.8rem', letterSpacing: '-0.02em' }}>
              {game.title}
            </h1>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>{game.tagline}</p>

            <ol className="briefing-steps">
              {game.howToPlay.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>

            <div
              style={{
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                borderRadius: 4,
                padding: '10px 14px',
                fontSize: '0.84rem',
                color: 'var(--text-muted)',
                marginBottom: 20,
              }}
            >
              <div>
                <strong style={{ color: 'var(--text)' }}>Controls:</strong> {game.controls}
              </div>
              <div style={{ marginTop: 4, fontSize: '0.78rem' }}>
                Strong accuracy (≥78%) promotes your mastery tier—raising difficulty and boosting your{' '}
                {catMeta.name} CPI potential.
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary" onClick={handleStart}>
                <Play size={16} /> Start Tier {currentTier}
              </button>
              <button className="btn btn-secondary" onClick={onBack}>
                Back to Index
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
                background: 'rgba(93, 169, 122, 0.14)',
                border: '1px solid rgba(93, 169, 122, 0.35)',
                color: '#7ac797',
                display: 'grid',
                placeItems: 'center',
                margin: '0 auto 12px',
              }}
            >
              <Trophy size={24} />
            </div>

            <h2 style={{ margin: '0 0 6px', fontSize: '1.55rem' }}>Session Logged</h2>
            <p style={{ color: 'var(--text-muted)', margin: '0 0 14px' }}>{lastOutput.summary}</p>

            {tierDelta !== 0 && (
              <div
                className={`feedback-banner ${tierDelta > 0 ? 'feedback-good' : 'feedback-info'}`}
                style={{ marginBottom: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <ArrowUpRight size={15} />
                {tierDelta > 0
                  ? `Mastery Promoted! Tier ${activeRunTier} → Tier ${newTier} (Next run will be harder & higher-scoring)`
                  : `Calibrated to Tier ${newTier} for steady mastery`}
              </div>
            )}

            <div className="stat-strip" style={{ marginBottom: 12 }}>
              <div className="stat-box">
                <div className="stat-box-label">Game CPI</div>
                <div className="stat-box-val" style={{ color: catMeta.color }}>
                  {lastRecord.cpi}
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-box-label">Game BQ</div>
                <div className="stat-box-val" style={{ color: '#9ab8f5' }}>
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
                <div className="stat-box-label">Mastery Tier</div>
                <div className="stat-box-val">
                  T{activeRunTier} → T{newTier}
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
                  gap: 8,
                  marginBottom: 18,
                }}
              >
                {lastOutput.metrics.map((m) => (
                  <div
                    key={m.label}
                    style={{
                      padding: '5px 10px',
                      borderRadius: 4,
                      background: 'var(--bg-elevated)',
                      border: '1px solid var(--border)',
                      fontSize: '0.78rem',
                    }}
                  >
                    <span style={{ color: 'var(--text-muted)' }}>{m.label}: </span>
                    <strong>{m.value}</strong>
                  </div>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={handleStart}>
                <RotateCcw size={15} /> Play Tier {newTier}
              </button>
              <button className="btn btn-secondary" onClick={onBack}>
                Back to Index
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
