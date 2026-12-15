import { Sprite } from '../../components/Sprite';
import React, { useMemo, useState } from 'react';
import { UserCheck } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { shuffle } from '../../utils/gameHelpers';

interface Character {
  id: string;
  name: string;
  bg: string;
  trait: string;
}

const CHARACTER_POOL: Character[] = [
  { id: 'maya', name: 'Maya', bg: '#7c3aed', trait: 'Loves watercolor painting' },
  { id: 'leo', name: 'Leo', bg: '#0284c7', trait: 'Plays jazz saxophone' },
  { id: 'priya', name: 'Priya', bg: '#059669', trait: 'Studies astronomy' },
  { id: 'mateo', name: 'Mateo', bg: '#d97706', trait: 'Bakes sourdough bread' },
  { id: 'clara', name: 'Clara', bg: '#db2777', trait: 'Collects vintage maps' },
  { id: 'omar', name: 'Omar', bg: '#4f46e5', trait: 'Builds model rockets' },
  { id: 'tessa', name: 'Tessa', bg: '#65a30d', trait: 'Grows heirloom figs' },
  { id: 'noah', name: 'Noah', bg: '#0f766e', trait: 'Restores analog clocks' },
];

interface Encounter {
  character: Character;
  isNew: boolean;
}

function buildEncounters(tier: number): Encounter[] {
  const cast = shuffle(CHARACTER_POOL);
  const seen: Character[] = [];
  const list: Encounter[] = [];
  const total = Math.min(13, 10 + Math.floor((tier - 1) / 3));

  for (let i = 0; i < total; i++) {
    const mustIntroduce = seen.length < 2 || (seen.length < cast.length && i % 2 === 1 && i < 8);
    if (mustIntroduce && seen.length < cast.length) {
      const ch = cast[seen.length];
      seen.push(ch);
      list.push({ character: ch, isNew: true });
    } else {
      const prevId = list[list.length - 1]?.character.id;
      const pool = seen.filter((c) => c.id !== prevId);
      const ch = pool[Math.floor(Math.random() * pool.length)] ?? seen[0];
      list.push({ character: ch, isNew: false });
    }
  }
  return list;
}

export const WhatsMyName: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const encounters = useMemo(() => buildEncounters(initialTier), [initialTier]);
  const [idx, setIdx] = useState(0);
  const [typedName, setTypedName] = useState('');
  const [score, setScore] = useState(0);
  const [recallsTotal, setRecallsTotal] = useState(0);
  const [recallsRight, setRecallsRight] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' } | null>(null);

  const cur = encounters[idx];

  const choicePool = useMemo(() => {
    const others = shuffle(CHARACTER_POOL.filter((c) => c.id !== cur.character.id)).slice(0, 3);
    return shuffle([cur.character, ...others]);
  }, [cur]);

  const moveNext = (nextScore: number, nextRight: number, nextTotal: number) => {
    if (idx + 1 >= encounters.length) {
      onFinish({
        score: nextScore,
        accuracy: nextTotal > 0 ? nextRight / nextTotal : 1,
        levelReached: 3,
        mistakes: nextTotal - nextRight,
        summary: `Recalled ${nextRight} of ${nextTotal} returning faces accurately!`,
        metrics: [
          { label: 'Faces Recalled', value: `${nextRight}/${nextTotal}` },
          { label: 'Total Encounters', value: `${encounters.length}` },
        ],
      });
    } else {
      setIdx((i) => i + 1);
      setTypedName('');
      setFeedback(null);
    }
  };

  const handleAcknowledgeNew = () => {
    sound.click();
    setScore((s) => s + 40);
    moveNext(score + 40, recallsRight, recallsTotal);
  };

  const submitRecall = (guessName: string, viaTyping: boolean) => {
    if (feedback) return;
    const norm = guessName.trim().toLowerCase();
    if (!norm) return;

    const isRight = norm === cur.character.name.toLowerCase();
    const nextTotal = recallsTotal + 1;
    const nextRight = recallsRight + (isRight ? 1 : 0);
    const pts = isRight ? (viaTyping ? 200 : 150) : 0;
    const nextScore = score + pts;

    if (isRight) sound.correct();
    else sound.wrong();

    setRecallsTotal(nextTotal);
    setRecallsRight(nextRight);
    setScore(nextScore);
    setFeedback({
      text: isRight
        ? `Yes! That's ${cur.character.name}! (+${pts} pts)`
        : `Oops—that's ${cur.character.name} (${cur.character.trait}).`,
      kind: isRight ? 'good' : 'bad',
    });

    window.setTimeout(() => moveNext(nextScore, nextRight, nextTotal), 1000);
  };

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Encounter</span>
          <span className="hud-val">
            {idx + 1} / {encounters.length}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Recalled</span>
          <span className="hud-val">
            {recallsRight} / {recallsTotal}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#3b82f6' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 18 }}>
        <div
          style={{
            width: 164,
            height: 164,
            overflow: 'hidden',
            borderRadius: '50%',
            background: cur.character.bg,
            border: '4px solid rgba(255,255,255,0.28)',
            display: 'grid',
            placeItems: 'center',
            fontSize: '4.4rem',
            boxShadow: '0 12px 30px rgba(0,0,0,0.35)',
          }}
        >
          <Sprite name={'cast/' + cur.character.id} size={156} alt="Guest portrait" />
        </div>

        {cur.isNew ? (
          <>
            <div style={{ textAlign: 'center' }}>
              <div className="iq-badge" style={{ display: 'inline-block', marginBottom: 8 }}>
                New Introduction
              </div>
              <h2 style={{ margin: '0 0 4px', fontSize: '1.75rem' }}>
                “Hi, I’m {cur.character.name}!”
              </h2>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                Remember me: {cur.character.trait}
              </p>
            </div>
            <button className="btn btn-primary" onClick={handleAcknowledgeNew}>
              <UserCheck size={16} /> Nice to meet you!
            </button>
          </>
        ) : (
          <>
            <div style={{ textAlign: 'center' }}>
              <h3 style={{ margin: '0 0 4px' }}>Welcome back! What’s my name?</h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                Type my name for a bonus (+200), or tap a name below (+150)
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitRecall(typedName, true);
              }}
              style={{ display: 'flex', gap: 8, maxWidth: '100%' }}
            >
              <input
                type="text"
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                placeholder="Type name..."
                disabled={!!feedback}
                style={{
                  minWidth: 0, padding: '10px 14px',
                  borderRadius: 4,
                  background: '#0b1428',
                  border: '1px solid var(--border-strong)',
                  color: '#fff',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
              <button className="btn btn-primary" type="submit" disabled={!!feedback || !typedName.trim()}>
                Submit
              </button>
            </form>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
              {choicePool.map((ch) => (
                <button
                  key={ch.id}
                  className="btn btn-secondary"
                  disabled={!!feedback}
                  onClick={() => submitRecall(ch.name, false)}
                >
                  {ch.name}
                </button>
              ))}
            </div>

            {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}
          </>
        )}
      </div>
    </div>
  );
};
