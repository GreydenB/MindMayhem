import React, { useCallback, useRef, useState } from 'react';
import { RotateCcw, Undo2 } from 'lucide-react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { randInt, useGameTimer } from '../../utils/gameHelpers';

function buildStarRing(nodeCount: number) {
  return Array.from({ length: nodeCount }, (_, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / nodeCount;
    return {
      id: i,
      x: 50 + Math.cos(angle) * 34,
      y: 52 + Math.sin(angle) * 34,
    };
  });
}

function canonicalEdgeSignature(seq: number[]): string {
  const edges: string[] = [];
  for (let i = 0; i < seq.length - 1; i++) {
    const a = seq[i];
    const b = seq[i + 1];
    edges.push(a < b ? `${a}-${b}` : `${b}-${a}`);
  }
  return edges.sort().join(',');
}

export const SpaceTrace: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const DURATION = 45;
  const nodeCount = initialTier >= 4 ? 6 : 5;
  const starCoords = React.useMemo(() => buildStarRing(nodeCount), [nodeCount]);
  const TARGET_DOTS = initialTier >= 6 ? 6 : 5;

  const [path, setPath] = useState<number[]>([]);
  const [bonusStar, setBonusStar] = useState<number>(() => randInt(0, nodeCount - 1));
  const [seenPatterns, setSeenPatterns] = useState<Set<string>>(new Set());
  const [score, setScore] = useState(0);
  const [uniqueCount, setUniqueCount] = useState(0);
  const [repeats, setRepeats] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'good' | 'bad' | 'info' } | null>(
    null
  );

  const finishedRef = useRef(false);
  const statsRef = useRef({ score, uniqueCount, repeats });
  statsRef.current = { score, uniqueCount, repeats };

  const handleExpire = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const s = statsRef.current;
    const total = s.uniqueCount + s.repeats;
    onFinish({
      score: s.score,
      accuracy: total > 0 ? s.uniqueCount / total : 1,
      levelReached: Math.max(1, Math.floor(s.uniqueCount / 3) + 1),
      mistakes: s.repeats,
      summary: `Created ${s.uniqueCount} unique star constellations!`,
      metrics: [
        { label: 'Unique Patterns', value: `${s.uniqueCount}` },
        { label: 'Repeated Shapes', value: `${s.repeats}` },
      ],
    });
  }, [onFinish]);

  const timeLeft = useGameTimer(DURATION, handleExpire, true);

  const handleStarClick = (starId: number) => {
    if (finishedRef.current) return;
    const last = path[path.length - 1];
    if (last === starId) return; // Can't connect a dot directly to itself

    sound.click();
    const nextPath = [...path, starId];

    if (nextPath.length < TARGET_DOTS) {
      setPath(nextPath);
      return;
    }

    // Complete 5-dot (4-segment) pattern!
    const sig = canonicalEdgeSignature(nextPath);
    if (seenPatterns.has(sig)) {
      sound.wrong();
      setRepeats((r) => r + 1);
      setStreak(0);
      setFeedback({ text: 'Pattern already drawn! Try a new constellation.', kind: 'bad' });
      setPath([]);
    } else {
      sound.correct();
      const nextSeen = new Set(seenPatterns);
      nextSeen.add(sig);
      setSeenPatterns(nextSeen);

      const hitBonus = nextPath[0] === bonusStar;
      const ns = streak + 1;
      const pts = 85 + (hitBonus ? 45 : 0) + Math.min(50, ns * 6);
      setStreak(ns);
      setUniqueCount((u) => u + 1);
      setScore((sc) => sc + pts);
      setBonusStar(randInt(0, nodeCount - 1));
      setFeedback({
        text: hitBonus
          ? `Unique pattern + Bonus Star start! (+${pts})`
          : `Unique pattern #${nextSeen.size}! (+${pts})`,
        kind: 'good',
      });
      setPath([]);
    }
  };

  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Time</span>
          <span className="hud-val">{timeLeft.toFixed(1)}s</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Unique Shapes</span>
          <span className="hud-val">{uniqueCount}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Streak</span>
          <span className="hud-val">{streak}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#10b981' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 14 }}>
        <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', textAlign: 'center' }}>
          Click <strong>{TARGET_DOTS} stars</strong> in sequence ({path.length}/{TARGET_DOTS}) to draw a unique
          {TARGET_DOTS - 1}-line pattern. Start on the <strong style={{ color: '#facc15' }}>★ Gold Star</strong> for
          bonus points!
        </div>

        <svg
          viewBox="0 0 100 100"
          style={{
            width: 300,
            height: 290,
            borderRadius: 6,
            background: 'radial-gradient(circle, #101936, #070b18)',
            border: '2px solid rgba(16,185,129,0.28)',
          }}
        >
          {/* Drawn lines */}
          {path.slice(0, -1).map((fromId, idx) => {
            const toId = path[idx + 1];
            const p1 = starCoords[fromId];
            const p2 = starCoords[toId];
            return (
              <line
                key={idx}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#34d399"
                strokeWidth={2.6}
                strokeLinecap="round"
              />
            );
          })}

          {/* Stars */}
          {starCoords.map((st) => {
            const isBonus = st.id === bonusStar && path.length === 0;
            const isCurrentEnd = path[path.length - 1] === st.id;
            const visited = path.includes(st.id);
            return (
              <g
                key={st.id}
                onClick={() => handleStarClick(st.id)}
                style={{ cursor: 'pointer' }}
              >
                <circle
                  cx={st.x}
                  cy={st.y}
                  r={7.5}
                  fill={
                    isCurrentEnd
                      ? '#10b981'
                      : isBonus
                      ? 'rgba(250,204,21,0.25)'
                      : visited
                      ? 'rgba(52,211,153,0.25)'
                      : '#172546'
                  }
                  stroke={isBonus ? '#facc15' : isCurrentEnd ? '#a7f3d0' : '#38bdf8'}
                  strokeWidth={isBonus ? 1.8 : 1.3}
                />
                <text
                  x={st.x}
                  y={st.y + 1.6}
                  textAnchor="middle"
                  fontSize="5.5"
                  fill={isBonus ? '#facc15' : '#f8fafc'}
                  style={{ pointerEvents: 'none' }}
                >
                  {isBonus ? '★' : '✦'}
                </text>
              </g>
            );
          })}
        </svg>

        {feedback && <div className={`feedback-banner feedback-${feedback.kind}`}>{feedback.text}</div>}

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn btn-secondary btn-sm"
            disabled={path.length === 0}
            onClick={() => {
              sound.click();
              setPath((p) => p.slice(0, -1));
            }}
          >
            <Undo2 size={15} /> Undo Star
          </button>
          <button
            className="btn btn-secondary btn-sm"
            disabled={path.length === 0}
            onClick={() => {
              sound.click();
              setPath([]);
            }}
          >
            <RotateCcw size={15} /> Clear
          </button>
        </div>
      </div>
    </div>
  );
};
