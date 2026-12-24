import { useEffect, useLayoutEffect, useRef, useState, type ComponentType } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from 'lucide-react';
import { CATEGORY_MAP } from '../engine/categories';
import { formatAccuracy } from '../engine/scoring';
import { markTutorialSeen } from '../engine/storage';
import { DAILY_PROGRESSION_VERSION } from '../play/engine';
import { GAME_TUTORIALS, type DemoFrame } from '../play/tutorials';
import type { GameMeta, GameProps, GameSessionOutput } from '../types/game';
import { GameTheater } from './GameTheater';
import { Portal } from './Portal';
import './GameTutorial.css';

interface GameTutorialProps {
  game: GameMeta;
  Component: ComponentType<GameProps>;
  username: string | null;
  tier: number;
  untimed?: boolean;
  daily?: { started: boolean; rulesVersion: number };
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPlay: () => void;
  onBackToRules: () => void;
}

const ignore = () => {};

// Fit each game's own board into the illustration panel. Measure the actual
// element after scaling so the pointer also follows SVG, font and layout changes.
function DemoBoard({ Component, frame, advance }: {
  Component: ComponentType<GameProps>;
  frame: DemoFrame;
  advance: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const host = panel.current!, content = board.current!, focus = marker.current!;
    const measure = () => {
      const scale = Math.min(
        (host.clientWidth - 32) / content.offsetWidth,
        (host.clientHeight - 40) / content.offsetHeight,
        1,
      );
      content.style.transform = `translate(-50%, -50%) scale(${scale})`;
      const target = content.querySelector(frame.target);
      focus.hidden = !target;
      if (!target) return;
      const box = target.getBoundingClientRect(), area = host.getBoundingClientRect();
      const x = box.left - area.left, y = box.top - area.top;
      Object.assign(focus.style, {
        left: x - 4 + 'px', top: y - 4 + 'px',
        width: box.width + 8 + 'px', height: box.height + 8 + 'px',
      });
      // Place the arrow outside the selection on the side with the most room.
      const spaces = [y, area.width - x - box.width, area.height - y - box.height, x];
      focus.dataset.side = ['top', 'right', 'bottom', 'left'][spaces.indexOf(Math.max(...spaces))];
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(host);
    resize.observe(content);
    return () => resize.disconnect();
  }, [frame]);

  return (
    <div className="briefing-art demo-panel" ref={panel}>
      <div ref={board} className="demo-board" data-target={frame.target} inert aria-hidden="true">
        <Component key={frame.caption} initialTier={1} demo={frame.replay} onFinish={ignore} onExit={ignore} />
      </div>
      <button className="demo-marker" ref={marker} aria-label="Advance guided demo" onClick={advance}>
        <ArrowRight size={36} strokeWidth={3.5} />
      </button>
    </div>
  );
}

export function GameTutorial({
  game, Component, username, tier, daily, untimed, soundEnabled, onToggleSound, onPlay, onBackToRules,
}: GameTutorialProps) {
  const frames = GAME_TUTORIALS[game.id];
  const [phase, setPhase] = useState<'demo' | 'ready' | 'practice' | 'complete'>('demo');
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(false);
  const [result, setResult] = useState<GameSessionOutput>();
  const showing = phase === 'demo';
  const playing = phase === 'practice';
  const last = index === frames.length - 1;
  const frame = frames[index];
  const progressive = daily && daily.rulesVersion >= DAILY_PROGRESSION_VERSION;
  const ratedLabel = daily && !username ? daily.started ? 'Resume guest attempt' : 'Start guest attempt'
    : daily?.started ? 'Resume official attempt'
    : daily ? 'Start official attempt'
    : game.id === 'expedition' ? 'Open expedition' : `Play Tier ${tier} for FCR`;

  useLayoutEffect(() => { window.scrollTo(0, 0); }, [phase]);
  // Opening the guide counts even if the player goes straight back to the rules.
  useEffect(() => { markTutorialSeen(username, game.id); }, [username, game.id]);
  useEffect(() => {
    if (!auto || !showing || last) return;
    const timer = window.setTimeout(() => {
      setIndex(index + 1);
      if (index + 2 === frames.length) setAuto(false);
    }, Math.max(4000, frame.caption.length * 52));
    return () => clearTimeout(timer);
  }, [auto, showing, last, index, frames, frame]);

  function goTo(step: number) {
    setAuto(false);
    setIndex(step);
    setPhase('demo');
  }
  function ready() {
    setAuto(false);
    setPhase('ready');
  }
  function advance() {
    if (last) ready();
    else goTo(index + 1);
  }
  function playForReal() {
    onPlay();
  }

  return (
    <GameTheater
      game={game}
      phase={playing ? 'playing practice' : 'tutorial'}
      subtitle={playing ? <>Practice <i /> FCR unchanged</> : <>{CATEGORY_MAP[game.category].name} <i /> Quick Tutorial</>}
      backLabel={playing ? 'End practice' : 'Back to Rules'}
      onBack={playing ? ready : onBackToRules}
      soundEnabled={soundEnabled}
      onToggleSound={onToggleSound}
    >
      {playing ? (
        <Component
          initialTier={tier}
          untimed={untimed}
          practice
          dailyPracticeVersion={daily?.rulesVersion}
          onExit={ready}
          onFinish={(output) => {
            setResult(output);
            setPhase('complete');
          }}
        />
      ) : (
        <div className="field-guide tutorial-guide">
          {showing ? (
            <DemoBoard Component={Component} frame={frame} advance={advance} />
          ) : (
            <div className="briefing-art">
              <Portal game={game.id} />
              <div>
                <div className="guide-category">{daily ? 'Daily Five practice' : 'Practice'}</div>
                <h1>{game.title}</h1>
                <p>{game.tagline}</p>
              </div>
            </div>
          )}
          <div className="instructions tutorial-body">
            <div className="tutorial-tabs" role="group" aria-label="Tutorial steps">
              <button className={`tutorial-tab${showing ? ' active' : ''}`} aria-pressed={showing} onClick={() => goTo(0)}>
                1. Guided demo
              </button>
              <button className={`tutorial-tab${!showing ? ' active' : ''}`} aria-pressed={!showing} onClick={ready}>
                2. Practice round
              </button>
            </div>

            {showing ? (
              <>
                <div className="demo-progress">
                  <span className="guide-category">Step {index + 1} of {frames.length}</span>
                  <button onClick={() => {
                    if (last) setIndex(0);
                    setAuto(!auto);
                  }}>
                    {auto ? <Pause size={15} /> : last ? <RotateCcw size={15} /> : <Play size={15} />}
                    {auto ? 'Pause' : last ? 'Replay demo' : 'Auto-play'}
                  </button>
                </div>
                <p className="demo-caption" aria-live="polite" aria-atomic="true">{frame.caption}</p>
                <div className="guide-controls">{game.controls}</div>
                <div className="tutorial-actions">
                  <button className="btn btn-secondary" disabled={!index} onClick={() => goTo(index - 1)}>
                    <ArrowLeft size={16} /> Back
                  </button>
                  <button className="btn btn-primary" onClick={advance}>
                    {last ? 'Try practice' : 'Next step'} <ArrowRight size={16} />
                  </button>
                </div>
                <button className="tutorial-skip" onClick={playForReal}>Skip tutorial · {ratedLabel}</button>
              </>
            ) : (
              <>
                {phase === 'complete' && result ? (
                  <div role="status">
                    <h2>Practice complete</h2>
                    <p>{result.summary}</p>
                    <p className="practice-score">
                      {formatAccuracy(result.accuracy)} {game.id === 'steam-and-pour' ? 'uptime' : 'accuracy'} · {Math.round(result.score)} points
                    </p>
                  </div>
                ) : (
                  <>
                    <h2>Your turn</h2>
                    <p>{progressive ? 'The game gets harder as you play, just like in the Daily Five.' : 'Play a full practice round.'} You can end it at any time.</p>
                    <div className="guide-controls">{game.controls}</div>
                  </>
                )}
                <p className="practice-note">
                  Practice never changes your FCR or training progress.
                  {daily?.started ? ' Your daily game is paused.'
                    : daily ? ' Your daily attempt stays available.'
                    : game.id === 'expedition' ? ' Your seven-day campaign stays untouched.' : ''}
                </p>
                <div className="briefing-actions">
                  <button className={`btn ${phase === 'complete' ? 'btn-secondary' : 'btn-primary'}`} onClick={() => setPhase('practice')}>
                    {phase === 'complete' ? <><RotateCcw size={16} /> Practice again</> : <><Play size={16} /> Start practice</>}
                  </button>
                  <button className={`btn ${phase === 'complete' ? 'btn-primary' : 'btn-secondary'}`} onClick={playForReal}>
                    {ratedLabel} <ArrowRight size={16} />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </GameTheater>
  );
}
