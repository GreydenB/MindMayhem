import React, { useState } from 'react';

import { ArrowUpRight, Play, RotateCcw, BookOpen } from 'lucide-react';
import { categoriesOf, CATEGORY_MAP } from '../engine/categories';
import { GameTheater } from './GameTheater';
import { Portal } from './Portal';
import { Emblem } from './Emblem';
import { GameTutorial } from './GameTutorial';
import '../scenes.css';
import '../games.css';
import { formatAccuracy, tierAccuracyTarget, tierScoreTarget } from '../engine/scoring';
import { MAX_TIER } from '../engine/tiers';
import { mistakeAllowance } from '../play/engine';
import { registry, trainingLength } from '../play/registry';
import { sound } from '../engine/sound';
import { hasSeenTutorial, profileRequest, startSession } from '../engine/storage';
import type { PlayEvent } from '../play/engine';
import { GameMeta, GameProps, GameSessionOutput, PlayRecord, UserProgress } from '../types/game';

interface GameShellProps {
  progress: UserProgress;
  game: GameMeta;
  Component: React.ComponentType<GameProps>;
  currentTier: number;
  overallFcr: number | null;
  bestRecord: PlayRecord | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onRecordResult: (
    game: GameMeta,
    output: GameSessionOutput,
    tierPlayed: number,
  ) => { record: PlayRecord; nextTier: number; tierDelta: 0 | 1 };
  onBack: () => void;
}

export const GameShell: React.FC<GameShellProps> = ({
  progress,
  game,
  Component,
  currentTier,
  overallFcr,
  bestRecord,
  soundEnabled,
  onToggleSound,
  onRecordResult,
  onBack,
}) => {
  const allowance = progress.untimed && registry[game.id] ? mistakeAllowance(registry[game.id], currentTier) : undefined;
  const [phase, setPhase] = useState<'briefing' | 'tutorial' | 'playing' | 'results'>('briefing');
  const [runKey, setRunKey] = useState(0);
  const [activeRunTier, setActiveRunTier] = useState(currentTier);
  const [lastOutput, setLastOutput] = useState<GameSessionOutput | null>(null);
  const [lastRecord, setLastRecord] = useState<PlayRecord | null>(null);
  const [tierDelta, setTierDelta] = useState<0 | 1>(0);
  const [resultTier, setNewTier] = useState(currentTier);
  const newTier = Math.max(currentTier, resultTier);
  const player = progress.username ?? undefined;
  const tutorialSeen = phase === 'briefing' && hasSeenTutorial(progress, game.id);

  React.useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  const catMeta = CATEGORY_MAP[game.category];

  const abandon = () => {
    if (phase === 'playing' && player && session)
      void profileRequest(player, { action: 'abandon', seed: session.seed }).catch(() => {});
  };
  const leave = () => {
    abandon();
    if (document.fullscreenElement) void document.exitFullscreen();
    onBack();
  };

  const [starting, setStarting] = useState(false);
  const [session, setSession] = useState<Awaited<ReturnType<typeof startSession>>>();
  const checkpoint = React.useRef<Promise<string | undefined>>(Promise.resolve(undefined));
  const observe = (events: PlayEvent[]) => {
    if (!session || !player || session.untimed || session.reduced) return;
    checkpoint.current = checkpoint.current.then(async challenge => {
      if (!challenge) return;
      const data = await profileRequest(player, { action: 'observe', seed: session.seed, challenge, events });
      return data.challenge;
    }).catch(() => undefined);
  };
  const launchPlay = async () => {
    if (starting) return;
    sound.click();
    let tier = currentTier;
    let attempt;
    if (player && !game.persistent) {
      setStarting(true);
      try {
        attempt = await startSession(player, game.id);
        tier = attempt.tier;
      } catch {
        // A disconnected player can still train. The result is personal only.
      } finally {
        setStarting(false);
      }
    }
    setActiveRunTier(tier);
    setSession(attempt);
    checkpoint.current = Promise.resolve(attempt?.challenge);
    setRunKey((k) => k + 1);
    setPhase('playing');
  };

  const openTutorial = () => {
    sound.click();
    setPhase('tutorial');
  };

  const handleFinish = async (output: GameSessionOutput) => {
    if (output.proof && 'seed' in output.proof) {
      const challenge = await checkpoint.current;
      // A connection failure must not promote a result to the ranked track.
      if (!challenge) abandon();
      output = { ...output, proof: challenge ? { ...output.proof, challenge } : undefined };
    }
    sound.complete();
    const played = game.id === 'expedition' ? output.levelReached : activeRunTier;
    setActiveRunTier(played);
    const res = onRecordResult(game, output, played);
    setLastOutput(output);
    setLastRecord(res.record);
    setTierDelta(res.tierDelta);
    setNewTier(res.nextTier);
    setPhase('results');
  };

  if (!starting && phase === 'tutorial') {
    return (
      <GameTutorial
        game={game}
        Component={Component}
        username={player ?? null}
        untimed={progress.untimed}
        tier={currentTier}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onPlay={launchPlay}
        onBackToRules={() => setPhase('briefing')}
      />
    );
  }

  return (
    <GameTheater
      game={game}
      phase={phase}
      subtitle={game.id === 'expedition' && phase === 'playing' ? 'Expedition journal' : catMeta.name}
      backLabel="Games"
      onBack={leave}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
    >
      {starting && (
        <div className="round-summary">
          <div className="briefing-box" role="status">
            Preparing {game.title}…
          </div>
        </div>
      )}
      {!starting && phase === 'briefing' && (
        <div className="field-guide">
          <div className="briefing-art">
            <Portal game={game.id} />
            <div>
              <div className="guide-category">
                {categoriesOf(game)
                  .map((id) => CATEGORY_MAP[id].name)
                  .join(' · ')}{' '}
                · {trainingLength(game, progress.untimed)}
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
              <button className="btn btn-primary begin" onClick={tutorialSeen ? launchPlay : openTutorial}>
                <Play size={16} fill="currentColor" />{' '}
                {!tutorialSeen
                  ? 'Start Tutorial'
                  : game.id === 'expedition'
                    ? 'Open expedition'
                    : 'Start Tier ' + currentTier}
              </button>
              {tutorialSeen && (
                <button type="button" className="btn btn-secondary replay-tutorial" onClick={openTutorial}>
                  <BookOpen size={15} /> Replay Tutorial
                </button>
              )}
            </div>
            <small>
              {allowance !== undefined ? (
                <>Take your time. Finish with at most {allowance} {allowance === 1 ? 'mistake' : 'mistakes'}
                  {currentTier < MAX_TIER ? ' to unlock Tier ' + (currentTier + 1) : ''}. Going over the limit ends the run.</>
              ) : currentTier === MAX_TIER ? (
                `Maximum tier reached · Tier ${MAX_TIER} of ${MAX_TIER}`
              ) : game.id === 'expedition' ? (
                'Reach Aster Vale and finish all seven days to unlock the next tier. A missed destination keeps your current tier.'
              ) : (
                <>
                  Reach {Math.ceil(tierScoreTarget(game, currentTier))} points
                  {tierAccuracyTarget(game, currentTier) > 0 && ' with at least ' + Math.round(100 * tierAccuracyTarget(game, currentTier)) + '% accuracy'} to
                  unlock Tier {currentTier + 1}.
                </>
              )}
            </small>
          </div>
        </div>
      )}

      {phase === 'playing' && (
        <Component
          player={player}
          key={runKey}
          gameId={game.id}
          sessionSeed={session?.seed}
          sessionReduced={session?.reduced}
          onRound={observe}
          untimed={session?.untimed ?? progress.untimed}
          initialTier={activeRunTier}
          onFinish={handleFinish}
          onExit={() => { abandon(); setPhase('briefing'); }}
        />
      )}

      {!starting && phase === 'results' && lastOutput && lastRecord && (
        <div className="round-summary">
          <div className="briefing-box" style={{ textAlign: 'center' }}>
            <div className="round-mark">
              <Emblem name="leaderboard" />
            </div>

            <h2 style={{ margin: '0 0 6px', fontSize: '1.55rem' }}>{lastOutput.completed === false && allowance !== undefined ? 'Mistake limit reached' : 'Round Complete'}</h2>
            <p style={{ color: '#cbd5e1', margin: '0 0 14px' }}>{lastOutput.summary}</p>

            {player && !lastRecord.proof && (
              <p>This result counts toward your personal record only.</p>
            )}
            {player && lastRecord.proof && (session?.untimed || session?.reduced) && (
              <p>Adjusted timing · Your progress is saved separately from ranked play.</p>
            )}
            {tierDelta !== 0 && (
              <div
                className="feedback-banner feedback-good"
                style={{ marginBottom: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <ArrowUpRight size={15} />
                {newTier === MAX_TIER ? 'Maximum tier reached!' : 'Tier Up!'} Tier {activeRunTier} → Tier {newTier}
              </div>
            )}

            <div className="stat-strip" style={{ marginBottom: 12 }}>
              <div className="stat-box">
                <div className="stat-box-label">Session TCR</div>
                <div className="stat-box-val" style={{ color: '#fbbf24' }}>
                  {lastRecord.fcr}
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-box-label">Overall TCR</div>
                <div className="stat-box-val" style={{ color: '#93c5fd' }}>
                  {overallFcr ?? '—'}
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-box-label">{game.id === 'steam-and-pour' ? 'Uptime' : 'Accuracy'}</div>
                <div className="stat-box-val">{formatAccuracy(lastOutput.accuracy)}</div>
                {lastOutput.answers && lastOutput.answers.attempts > 0 && (
                  <small>{lastOutput.answers.correct} of {lastOutput.answers.attempts} correct</small>
                )}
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
                    : `${Math.max(lastRecord.fcr, bestRecord?.fcr ?? 0)}`}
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
              {!game.persistent && (
                <button className="btn btn-primary" onClick={launchPlay}>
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
    </GameTheater>
  );
};
