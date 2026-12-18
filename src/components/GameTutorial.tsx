import { useState } from 'react';
import { ArrowRight, CheckCircle2, Play, RotateCcw, SkipForward } from 'lucide-react';
import { CATEGORY_MAP } from '../engine/categories';
import { GAME_TUTORIALS } from '../play/tutorials';
import { GameMeta } from '../types/game';
import { Portal } from './Portal';

interface GameTutorialProps {
  game: GameMeta;
  tier: number;
  isReplay: boolean;
  onFinishTutorial: () => void;
  onSkipTutorial: () => void;
  onBackToRules: () => void;
}

export function GameTutorial({
  game,
  tier,
  isReplay,
  onFinishTutorial,
  onSkipTutorial,
  onBackToRules,
}: GameTutorialProps) {
  const spec = GAME_TUTORIALS[game.id];
  const catMeta = CATEGORY_MAP[game.category];
  const [step, setStep] = useState<0 | 1>(0);
  const [selected, setSelected] = useState<number | null>(null);

  if (!spec) {
    onFinishTutorial();
    return null;
  }

  const answeredCorrect = selected === spec.practice.answer;

  return (
    <div className="field-guide tutorial-guide">
      <div className="briefing-art">
        <Portal game={game.id} />
        <div>
          <div className="guide-category">
            {catMeta.name} · Quick Tutorial ({step + 1}/2)
          </div>
          <h1>{game.title}</h1>
          <p>{spec.objective}</p>
        </div>
      </div>

      <div className="instructions tutorial-body">
        <div className="tutorial-tabs" role="tablist" aria-label="Tutorial steps">
          <button
            type="button"
            className={`tutorial-tab${step === 0 ? ' active' : ''}`}
            onClick={() => setStep(0)}
          >
            1. Core Rules
          </button>
          <button
            type="button"
            className={`tutorial-tab${step === 1 ? ' active' : ''}`}
            onClick={() => setStep(1)}
          >
            2. Warm-Up Check
          </button>
        </div>

        {step === 0 ? (
          <>
            <h2>Before your round starts</h2>
            <ol className="briefing-steps">
              {spec.steps.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ol>
            <div className="guide-controls">{game.controls}</div>
            <div className="tutorial-actions">
              <button type="button" className="btn btn-primary" onClick={() => setStep(1)}>
                Try Quick Example <ArrowRight size={16} />
              </button>
              <button type="button" className="btn btn-secondary" onClick={onSkipTutorial}>
                <SkipForward size={15} /> Skip Tutorial
              </button>
            </div>
          </>
        ) : (
          <>
            <h2>Quick Check</h2>
            <p className="tutorial-question">{spec.practice.prompt}</p>
            <div className="tutorial-sample">{spec.practice.sample}</div>

            <div className="tutorial-options">
              {spec.practice.options.map((opt, idx) => {
                const picked = selected === idx;
                const right = idx === spec.practice.answer;
                const cls =
                  picked && right
                    ? 'tutorial-opt correct'
                    : picked && !right
                      ? 'tutorial-opt wrong'
                      : answeredCorrect && right
                        ? 'tutorial-opt correct'
                        : 'tutorial-opt';
                return (
                  <button
                    key={opt}
                    type="button"
                    className={cls}
                    onClick={() => setSelected(idx)}
                  >
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className={`tutorial-feedback ${answeredCorrect ? 'good' : 'hint'}`}>
                <CheckCircle2 size={16} />
                <span>
                  {answeredCorrect ? 'Spot on! ' : 'Not quite — '}
                  {spec.practice.explanation}
                </span>
              </div>
            )}

            <div className="tutorial-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={onFinishTutorial}
              >
                <Play size={16} fill="currentColor" />{' '}
                {game.id === 'roll-call' ? 'Open today’s album' : `Play Tier ${tier}`}
              </button>
              {isReplay ? (
                <button type="button" className="btn btn-secondary" onClick={onBackToRules}>
                  <RotateCcw size={15} /> Back to Rules
                </button>
              ) : (
                <button type="button" className="btn btn-secondary" onClick={onSkipTutorial}>
                  <SkipForward size={15} /> Skip & Play
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
