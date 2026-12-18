import React, { useState } from 'react';

import {
  Maximize,
  Minimize,
  ArrowLeft,
  ArrowUpRight,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  BookOpen,
} from 'lucide-react';
import { CATEGORY_MAP } from '../engine/categories';
import { Landscape } from './Landscape';
import { Portal } from './Portal';
import { Emblem } from './Emblem';
import { GameTutorial } from './GameTutorial';
import '../scenes.css';
import '../games.css';
import { cpiToBrainQuotient, tierScoreTarget } from '../engine/scoring';
import { sound } from '../engine/sound';
import { hasSeenTutorial, markTutorialSeen } from '../engine/storage';
import { GameMeta, GameProps, GameSessionOutput, PlayRecord } from '../types/game';

interface GameShellProps {
  player?: string;
  game: GameMeta;
  Component: React.ComponentType<GameProps>;
  currentTier: number;
  bestRecord: PlayRecord | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRecordResult: (
    game: GameMeta,
    output: GameSessionOutput,
    tierPlayed: number,
  ) => { record: PlayRecord; nextTier: number; tierDelta: -1 | 0 | 1 };
  onBack: () => void;
}

export const GameShell: React.FC<GameShellProps> = ({
  player,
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
  const [phase, setPhase] = useState<'briefing' | 'tutorial' | 'playing' | 'results'>('briefing');
  const [runKey, setRunKey] = useState(0);
  const [activeRunTier, setActiveRunTier] = useState(currentTier);
  const [lastOutput, setLastOutput] = useState<GameSessionOutput | null>(null);
  const [lastRecord, setLastRecord] = useState<PlayRecord | null>(null);
  const [tierDelta, setTierDelta] = useState<-1 | 0 | 1>(0);
  const [newTier, setNewTier] = useState(currentTier);
  const [tutorialSeen, setTutorialSeen] = useState(() => hasSeenTutorial(player ?? null, game.id));
  const [isTutorialReplay, setIsTutorialReplay] = useState(false);

  React.useEffect(() => {
    setTutorialSeen(hasSeenTutorial(player ?? null, game.id));
  }, [player, game.id]);

  React.useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  const catMeta = CATEGORY_MAP[game.category];
  const displayTier = phase === 'playing' ? activeRunTier : currentTier;

  const leave = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    onBack();
  };

  const launchPlay = () => {
    sound.click();
    setActiveRunTier(currentTier);
    setRunKey((k) => k + 1);
    setPhase('playing');
  };

  const handleStart = () => {
    if (!tutorialSeen) {
      sound.click();
      setIsTutorialReplay(false);
      setPhase('tutorial');
      return;
    }
    launchPlay();
  };

  const handleReplayTutorial = () => {
    sound.click();
    setIsTutorialReplay(true);
    setPhase('tutorial');
  };

  const finishTutorialAndPlay = () => {
    markTutorialSeen(player ?? null, game.id);
    setTutorialSeen(true);
    launchPlay();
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
        <button className="back-link" aria-label="Back to Games" onClick={leave}>
          <ArrowLeft /> <span>Games</span>
        </button>
        <div className="play-title">
          <strong>{game.title}</strong>
          <span>
            {catMeta.name} <i /> Tier {displayTier}
          </span>
        </div>
        <div className="play-options">
          <button onClick={onToggleSound} aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}>
            {soundEnabled ? <Volume2 /> : <VolumeX />}
          </button>
          {document.fullscreenEnabled && (
            <button
              aria-label={expanded ? 'Exit fullscreen' : 'Fullscreen'}
              onClick={() => {
                if (document.fullscreenElement) void document.exitFullscreen();
                else void document.documentElement.requestFullscreen().catch(() => {});
              }}
            >
              {expanded ? <Minimize /> : <Maximize />}
            </button>
          )}
        </div>
      </header>

      <main className="shell-wrap">
        {phase === 'briefing' && (
          <div className="field-guide">
            <div className="briefing-art">
              <Portal game={game.id} />
              <div>
                <div className="guide-category">
                  {catMeta.name} · {game.durationLabel}
                </div>
                <h1>{game.title}</h1>
                <p>{game.tagline}</p>
              </div>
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
              <div className="briefing-actions">
                <button className="btn btn-primary begin" onClick={handleStart}>
                  <Play size={16} fill="currentColor" />{' '}
                  {game.id === 'roll-call'
                    ? 'Open today’s album'
                    : tutorialSeen
                      ? 'Start Tier ' + currentTier
                      : 'Start Tutorial & Play Tier ' + currentTier}
                </button>
                <button type="button" className="btn btn-secondary replay-tutorial" onClick={handleReplayTutorial}>
                  <BookOpen size={15} /> {tutorialSeen ? 'Replay Tutorial' : 'Open Tutorial'}
                </button>
              </div>
              <small>
                Reach {Math.ceil(tierScoreTarget(game, currentTier))} points with at least 78% accuracy to
                unlock Tier {currentTier + 1}.
              </small>
            </div>
          </div>
        )}

        {phase === 'tutorial' && (
          <GameTutorial
            game={game}
            tier={currentTier}
            isReplay={isTutorialReplay}
            onFinishTutorial={finishTutorialAndPlay}
            onSkipTutorial={finishTutorialAndPlay}
            onBackToRules={() => setPhase('briefing')}
          />
        )}

        {phase === 'playing' && (
          <Component
            player={player}
            key={runKey}
            initialTier={activeRunTier}
            onFinish={handleFinish}
            onExit={() => setPhase('briefing')}
          />
        )}

        {phase === 'results' && lastOutput && lastRecord && (
          <div className="round-summary">
            <div className="briefing-box" style={{ textAlign: 'center' }}>
              <div className="round-mark">
                <Emblem name="leaderboard" />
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
                {game.id !== 'roll-call' && (
                  <button className="btn btn-primary" onClick={handleStart}>
                    <RotateCcw size={15} /> Play Tier {newTier}
                  </button>
                )}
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
