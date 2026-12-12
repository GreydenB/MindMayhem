import React, { useMemo, useState } from 'react';
import { ChefHat, Eye, Utensils } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { pickRandom, shuffle } from '../../utils/gameHelpers';

interface RecipeStep {
  action: string;
  ingredient: string;
  emoji: string;
}

const ACTIONS = ['Chop', 'Grill', 'Simmer', 'Whisk', 'Season', 'Plate'];
const INGREDIENTS = [
  { name: 'Tomato', emoji: '🍅' },
  { name: 'Cheese', emoji: '🧀' },
  { name: 'Mushroom', emoji: '🍄' },
  { name: 'Pepper', emoji: '🫑' },
  { name: 'Egg', emoji: '🥚' },
  { name: 'Herb', emoji: '🌿' },
  { name: 'Onion', emoji: '🧅' },
  { name: 'Garlic', emoji: '🧄' },
];

function generateRecipe(orderNum: number, tier: number): RecipeStep[] {
  const len = Math.min(8, 2 + orderNum + Math.floor((tier - 1) / 2));
  const ingPool = shuffle(INGREDIENTS);
  return Array.from({ length: len }, (_, i) => {
    const ing = ingPool[i % ingPool.length];
    return {
      action: pickRandom(ACTIONS),
      ingredient: ing.name,
      emoji: ing.emoji,
    };
  });
}

export const CognitionKitchen: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const TOTAL_ORDERS = 4;
  const [orderNum, setOrderNum] = useState(1);
  const [recipe, setRecipe] = useState<RecipeStep[]>(() => generateRecipe(1, initialTier));
  const [phase, setPhase] = useState<'study' | 'cook'>('study');
  const [studyStart, setStudyStart] = useState(() => performance.now());
  const [stepIdx, setStepIdx] = useState(0);
  const [chosenAction, setChosenAction] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [correctSteps, setCorrectSteps] = useState(0);
  const [studyBonusSum, setStudyBonusSum] = useState(0);
  const [peekOpen, setPeekOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' | 'info' } | null>(
    null
  );

  const visibleIngredients = useMemo(() => {
    const usedNames = new Set(recipe.map((r) => r.ingredient));
    const needed = INGREDIENTS.filter((i) => usedNames.has(i.name));
    const extras = INGREDIENTS.filter((i) => !usedNames.has(i.name)).slice(0, 2);
    return shuffle([...needed, ...extras]);
  }, [recipe]);

  const handleReadyToCook = () => {
    sound.click();
    const studySec = (performance.now() - studyStart) / 1000;
    const bonus = Math.max(0, Math.round((12 - studySec) * 8));
    setStudyBonusSum((b) => b + bonus);
    setPhase('cook');
    setStepIdx(0);
    setChosenAction(null);
    setFeedback(null);
  };

  const handleIngredientClick = (ingName: string) => {
    if (phase !== 'cook' || !chosenAction) {
      setFeedback({ text: 'Pick an action (Chop, Grill, etc.) first!', kind: 'info' });
      return;
    }

    const expected = recipe[stepIdx];
    if (chosenAction === expected.action && ingName === expected.ingredient) {
      sound.correct();
      const nextCorrect = correctSteps + 1;
      setCorrectSteps(nextCorrect);
      setChosenAction(null);

      if (stepIdx + 1 >= recipe.length) {
        const orderPts = 170 + orderNum * 40 + Math.round(studyBonusSum / orderNum);
        const nextScore = score + orderPts;
        setScore(nextScore);

        if (orderNum >= TOTAL_ORDERS) {
          const totalAttempts = nextCorrect + mistakes;
          onFinish({
            score: nextScore,
            accuracy: totalAttempts > 0 ? nextCorrect / totalAttempts : 1,
            levelReached: TOTAL_ORDERS,
            mistakes,
            summary: `Served all ${TOTAL_ORDERS} gourmet dishes from memory!`,
            metrics: [
              { label: 'Dishes Served', value: `${TOTAL_ORDERS}/${TOTAL_ORDERS}` },
              { label: 'Steps Executed', value: `${nextCorrect}` },
              { label: 'Mistakes', value: `${mistakes}` },
            ],
          });
        } else {
          setFeedback({ text: `Order #${orderNum} plated! (+${orderPts} pts)`, kind: 'good' });
          window.setTimeout(() => {
            const nextOrd = orderNum + 1;
            setOrderNum(nextOrd);
            setRecipe(generateRecipe(nextOrd, initialTier));
            setPhase('study');
            setStudyStart(performance.now());
            setStepIdx(0);
            setChosenAction(null);
            setFeedback(null);
          }, 800);
        }
      } else {
        setStepIdx((i) => i + 1);
        setFeedback({ text: `Step ${stepIdx + 1} complete!`, kind: 'good' });
      }
    } else {
      sound.wrong();
      setMistakes((m) => m + 1);
      setChosenAction(null);
      setFeedback({
        text: `Not quite for Step ${stepIdx + 1}! Try again or peek at the recipe.`,
        kind: 'bad',
      });
    }
  };

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Order</span>
          <span className="hud-val">
            {orderNum} / {TOTAL_ORDERS}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Phase</span>
          <span className="hud-val">{phase === 'study' ? 'Memorize' : `Step ${stepIdx + 1}/${recipe.length}`}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#3b82f6' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 18 }}>
        {phase === 'study' ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#93c5fd' }}>
              <ChefHat size={22} />
              <strong>Prep Ticket — Order #{orderNum} (Tier {initialTier})</strong>
            </div>

            <div
              style={{
                width: '100%',
                maxWidth: 440,
                background: '#0b1428',
                border: '1px solid rgba(59,130,246,0.35)',
                borderRadius: 6,
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              {recipe.map((st, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '8px 12px',
                    borderRadius: 4,
                    background: 'rgba(255,255,255,0.04)',
                  }}
                >
                  <span style={{ fontWeight: 800, color: '#60a5fa', minWidth: 24 }}>{i + 1}.</span>
                  <span style={{ fontSize: '1.35rem' }}>{st.emoji}</span>
                  <span style={{ fontWeight: 700 }}>
                    {st.action} {st.ingredient}
                  </span>
                </div>
              ))}
            </div>

            <button className="btn btn-primary" onClick={handleReadyToCook}>
              <Utensils size={16} /> Ready to Cook!
            </button>
          </>
        ) : (
          <>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>
              Execute Step {stepIdx + 1} of {recipe.length}: Pick Action, then Ingredient
            </div>

            {peekOpen && (
              <div className="feedback-banner feedback-info">
                Peek Step {stepIdx + 1}: {recipe[stepIdx].action} {recipe[stepIdx].ingredient}
              </div>
            )}

            {/* Actions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {ACTIONS.map((act) => (
                <button
                  key={act}
                  onClick={() => {
                    sound.click();
                    setChosenAction(act);
                    setFeedback(null);
                  }}
                  style={{
                    padding: '9px 15px',
                    borderRadius: 4,
                    fontWeight: 700,
                    background: chosenAction === act ? '#3b82f6' : '#1e293b',
                    color: chosenAction === act ? '#fff' : '#e2e8f0',
                    border:
                      chosenAction === act
                        ? '2px solid #93c5fd'
                        : '1px solid var(--border-strong)',
                  }}
                >
                  {act}
                </button>
              ))}
            </div>

            {/* Ingredients */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', maxWidth: 520 }}>
              {visibleIngredients.map((ing) => (
                <button
                  key={ing.name}
                  onClick={() => handleIngredientClick(ing.name)}
                  style={{
                    width: 96,
                    height: 82,
                    borderRadius: 4,
                    background: '#0f1b33',
                    border: '1px solid var(--border-strong)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 4,
                  }}
                >
                  <span style={{ fontSize: '1.75rem' }}>{ing.emoji}</span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700 }}>{ing.name}</span>
                </button>
              ))}
            </div>

            {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}

            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                sound.click();
                setScore((s) => Math.max(0, s - 25));
                setPeekOpen(true);
                window.setTimeout(() => setPeekOpen(false), 1800);
              }}
            >
              <Eye size={14} /> Peek Step (-25 pts)
            </button>
          </>
        )}
      </div>
    </div>
  );
};
