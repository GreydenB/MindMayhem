import React, { useMemo, useState } from 'react';
import { Waves } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { shuffle } from '../../utils/gameHelpers';

interface BeachItem {
  id: string;
  label: string;
  emoji: string;
}

const BEACH_POOL: BeachItem[] = [
  { id: 'shell', label: 'Scallop', emoji: '🐚' },
  { id: 'crab', label: 'Crab', emoji: '🦀' },
  { id: 'star', label: 'Starfish', emoji: '⭐' },
  { id: 'pearl', label: 'Pearl', emoji: '🦪' },
  { id: 'bottle', label: 'Bottle', emoji: '🍾' },
  { id: 'ball', label: 'Beach Ball', emoji: '🏐' },
  { id: 'coral', label: 'Coral', emoji: '🪸' },
  { id: 'anchor', label: 'Anchor', emoji: '⚓' },
  { id: 'compass', label: 'Compass', emoji: '🧭' },
  { id: 'gem', label: 'Sea Glass', emoji: '💎' },
  { id: 'conch', label: 'Hermit', emoji: '🐌' },
];

export const TidalTreasures: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const TOTAL_TIDES = 4;
  const [tide, setTide] = useState(1);
  const itemsInRound = useMemo(() => {
    const count = Math.min(BEACH_POOL.length, 3 + tide * 2 + Math.floor((initialTier - 1) / 2));
    return shuffle(BEACH_POOL).slice(0, count);
  }, [tide, initialTier]);

  const [displayItems, setDisplayItems] = useState<BeachItem[]>(() => itemsInRound);
  const [collectedIds, setCollectedIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [totalCollected, setTotalCollected] = useState(0);
  const [totalPossible, setTotalPossible] = useState(0);
  const [strikes, setStrikes] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' } | null>(null);

  // Sync display items when tide changes
  React.useEffect(() => {
    setDisplayItems(shuffle(itemsInRound));
    setCollectedIds([]);
  }, [itemsInRound]);

  const advanceTide = (nextScore: number, nextCollected: number, nextPossible: number, nextStrikes: number) => {
    if (tide >= TOTAL_TIDES) {
      onFinish({
        score: nextScore,
        accuracy: nextPossible > 0 ? Math.min(1, nextCollected / nextPossible) : 1,
        levelReached: TOTAL_TIDES,
        mistakes: nextStrikes,
        summary: `Collected ${nextCollected} unique beach treasures across ${TOTAL_TIDES} tides!`,
        metrics: [
          { label: 'Treasures Found', value: `${nextCollected}/${nextPossible}` },
          { label: 'Repeat Strikes', value: `${nextStrikes}` },
        ],
      });
    } else {
      window.setTimeout(() => {
        setTide((t) => t + 1);
        setFeedback(null);
      }, 850);
    }
  };

  const handlePick = (item: BeachItem) => {
    if (feedback) return;
    if (collectedIds.includes(item.id)) {
      sound.wrong();
      const nextStrikes = strikes + 1;
      setStrikes(nextStrikes);
      setFeedback({
        text: `Already picked ${item.label} this tide! Wave ends (${collectedIds.length}/${itemsInRound.length}).`,
        kind: 'bad',
      });
      advanceTide(
        score,
        totalCollected + collectedIds.length,
        totalPossible + itemsInRound.length,
        nextStrikes
      );
      return;
    }

    sound.correct();
    const nextIds = [...collectedIds, item.id];
    const pts = 45 + nextIds.length * 10;
    const nextScore = score + pts;
    setCollectedIds(nextIds);
    setScore(nextScore);

    if (nextIds.length === itemsInRound.length) {
      const clearBonus = 100;
      const boosted = nextScore + clearBonus;
      setScore(boosted);
      setFeedback({
        text: `All ${itemsInRound.length} treasures collected cleanly! (+${clearBonus} bonus)`,
        kind: 'good',
      });
      advanceTide(
        boosted,
        totalCollected + nextIds.length,
        totalPossible + itemsInRound.length,
        strikes
      );
    } else {
      // Wash tide: shuffle board positions!
      setDisplayItems(shuffle(itemsInRound));
    }
  };

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Tide</span>
          <span className="hud-val">
            {tide} / {TOTAL_TIDES}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Collected</span>
          <span className="hud-val">
            {collectedIds.length} / {itemsInRound.length}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#38bdf8' }}>
          <Waves size={20} />
          <strong>Pick a treasure you have NOT picked yet this round!</strong>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            justifyContent: 'center',
            maxWidth: 560,
            padding: 20,
            borderRadius: 6,
            background: 'linear-gradient(180deg, rgba(14,116,144,0.22), rgba(180,130,70,0.16))',
            border: '2px solid rgba(56,189,248,0.25)',
          }}
        >
          {displayItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handlePick(item)}
              style={{
                width: 92,
                height: 92,
                borderRadius: 6,
                background: '#0f1c36',
                border: '2px solid rgba(148,163,184,0.25)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 4,
              }}
            >
              <span style={{ fontSize: '2.2rem' }}>{item.emoji}</span>
              <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}
      </div>
    </div>
  );
};
