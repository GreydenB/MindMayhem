import React, { useEffect, useState } from 'react';
import { sound } from '../../engine/sound';
import { GameProps } from '../../types/game';
import { randInt, shuffle } from '../../utils/gameHelpers';

type BumperType = '/' | '\\';
type EdgeSide = 'T' | 'B' | 'L' | 'R';

interface PinballPuzzle {
  size: number;
  bumpers: Map<string, BumperType>;
  entry: { side: EdgeSide; idx: number };
  expectedExit: { side: EdgeSide; idx: number };
  trace: Array<[number, number]>;
}

function simulatePinball(
  size: number,
  bumpers: Map<string, BumperType>,
  entry: { side: EdgeSide; idx: number }
) {
  let r = entry.side === 'T' ? 0 : entry.side === 'B' ? size - 1 : entry.idx;
  let c = entry.side === 'L' ? 0 : entry.side === 'R' ? size - 1 : entry.idx;
  let dr = entry.side === 'T' ? 1 : entry.side === 'B' ? -1 : 0;
  let dc = entry.side === 'L' ? 1 : entry.side === 'R' ? -1 : 0;

  const trace: Array<[number, number]> = [];
  let guard = 0;

  while (r >= 0 && r < size && c >= 0 && c < size && guard < 100) {
    guard++;
    trace.push([r, c]);
    const b = bumpers.get(`${r},${c}`);
    if (b === '/') {
      // (dr, dc) -> (-dc, -dr)
      [dr, dc] = [-dc, -dr];
    } else if (b === '\\') {
      // (dr, dc) -> (dc, dr)
      [dr, dc] = [dc, dr];
    }
    r += dr;
    c += dc;
  }

  let exitSide: EdgeSide = 'T';
  let exitIdx = 0;
  if (r < 0) {
    exitSide = 'T';
    exitIdx = c;
  } else if (r >= size) {
    exitSide = 'B';
    exitIdx = c;
  } else if (c < 0) {
    exitSide = 'L';
    exitIdx = r;
  } else {
    exitSide = 'R';
    exitIdx = r;
  }

  return { expectedExit: { side: exitSide, idx: exitIdx }, trace };
}

function generatePinball(round: number): PinballPuzzle {
  const size = round <= 2 ? 4 : round <= 4 ? 5 : 6;
  const numBumpers = Math.min(size * size - 3, 2 + round);
  const allCoords = shuffle(
    Array.from({ length: size * size }, (_, i) => [Math.floor(i / size), i % size] as [number, number])
  );
  const bumpers = new Map<string, BumperType>();
  for (let i = 0; i < numBumpers; i++) {
    const [r, c] = allCoords[i];
    bumpers.set(`${r},${c}`, Math.random() < 0.5 ? '/' : '\\');
  }

  const sides: EdgeSide[] = ['T', 'B', 'L', 'R'];
  // Try entries until we find one hitting at least 2 bumpers so it's interesting
  for (let attempt = 0; attempt < 25; attempt++) {
    const entry = {
      side: sides[randInt(0, 3)],
      idx: randInt(0, size - 1),
    };
    const sim = simulatePinball(size, bumpers, entry);
    const hits = sim.trace.filter(([r, c]) => bumpers.has(`${r},${c}`)).length;
    if (hits >= Math.min(2, round)) {
      return { size, bumpers, entry, ...sim };
    }
  }

  const entry = { side: 'L' as EdgeSide, idx: 1 };
  const sim = simulatePinball(size, bumpers, entry);
  return { size, bumpers, entry, ...sim };
}

export const PinballRecall: React.FC<GameProps> = ({ initialTier, onFinish }) => {
  const TOTAL_LAUNCHES = 6;
  const tierBoost = Math.floor((initialTier - 1) / 2);
  const [launch, setLaunch] = useState(1);
  const [puzzle, setPuzzle] = useState<PinballPuzzle>(() => generatePinball(1 + tierBoost));
  const [phase, setPhase] = useState<'memorize' | 'predict' | 'reveal'>('memorize');
  const [chosenExit, setChosenExit] = useState<{ side: EdgeSide; idx: number } | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const studyMs = Math.max(1400, 2200 + puzzle.bumpers.size * 220 - (initialTier - 1) * 140);
  useEffect(() => {
    if (phase !== 'memorize') return;
    const id = window.setTimeout(() => setPhase('predict'), studyMs);
    return () => window.clearTimeout(id);
  }, [phase, puzzle, studyMs]);

  const lastShot = React.useRef<number>(0);
  useEffect(() => () => window.clearTimeout(lastShot.current), []);
  const handleExitClick = (side: EdgeSide, idx: number) => {
    if (phase !== 'predict') return;
    setChosenExit({ side, idx });
    setPhase('reveal');

    const isRight = side === puzzle.expectedExit.side && idx === puzzle.expectedExit.idx;
    if (isRight) sound.correct();
    else sound.wrong();

    const nextScore = score + (isRight ? 175 + launch * 20 : 25);
    const nextCorrect = correctCount + (isRight ? 1 : 0);
    setScore(nextScore);
    setCorrectCount(nextCorrect);

    lastShot.current = window.setTimeout(() => {
      if (launch >= TOTAL_LAUNCHES) {
        onFinish({
          score: nextScore,
          accuracy: nextCorrect / TOTAL_LAUNCHES,
          levelReached: puzzle.size - 2,
          mistakes: TOTAL_LAUNCHES - nextCorrect,
          summary: `Predicted ${nextCorrect} of ${TOTAL_LAUNCHES} hidden pinball trajectories!`,
          metrics: [
            { label: 'Correct Exits', value: `${nextCorrect}/${TOTAL_LAUNCHES}` },
            { label: 'Max Grid', value: `${puzzle.size}×${puzzle.size}` },
          ],
        });
      } else {
        const nl = launch + 1;
        setLaunch(nl);
        setPuzzle(generatePinball(nl + tierBoost));
        setChosenExit(null);
        setPhase('memorize');
      }
    }, 1800);
  };

  const n = puzzle.size;
  const slots = Array.from({length:n}, (_, i) => i);
  const sides: EdgeSide[] = ['T','B','L','R'];
  const edgePoint = ({side,idx}: PinballPuzzle['entry']) => [
    side === 'L' ? .5 : side === 'R' ? n+1.5 : idx+1.5,
    side === 'T' ? .5 : side === 'B' ? n+1.5 : idx+1.5,
  ];
  const reveal = phase === 'reveal';
  const entry = edgePoint(puzzle.entry);
  const points = [entry, ...puzzle.trace.map(([r,c]) => [c+1.5,r+1.5]), edgePoint(puzzle.expectedExit)];
  const route = 'M' + points.map(p => p.join(' ')).join('L');
  const win = chosenExit?.side === puzzle.expectedExit.side && chosenExit.idx === puzzle.expectedExit.idx;


  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">Launch</span>
          <span className="hud-val">
            {launch} / {TOTAL_LAUNCHES}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Bumpers</span>
          <span className="hud-val">{puzzle.bumpers.size}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#3b82f6' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage pinball-stage">
        <div className="cue" role="status">
          {phase === 'memorize' ? 'Remember the angled bumpers.' :
           reveal ? win ? 'Perfect shot!' : 'Follow the ball to the glowing exit.' : 'Which gate will the ball roll through?'}
        </div>
        <div className="cabinet" key={launch}>
          <div className="machine" style={{gridTemplate: `repeat(${n+2},1fr) / repeat(${n+2},1fr)`}}>
            {sides.flatMap(side => slots.map(idx => {
              const [x,y] = edgePoint({side,idx});
              const start = side === puzzle.entry.side && idx === puzzle.entry.idx;
              const goal = reveal && side === puzzle.expectedExit.side && idx === puzzle.expectedExit.idx;
              const guess = reveal && side === chosenExit?.side && idx === chosenExit.idx;
              return (
                <button key={side+idx} className="gate" aria-label={`${side} gate ${idx+1}`}
                  data-state={goal ? 'goal' : guess ? 'wrong' : start ? 'entry' : phase}
                  style={{gridColumn:x+.5,gridRow:y+.5}}
                  onClick={() => handleExitClick(side,idx)} disabled={phase !== 'predict'}>
                  {start ? {T:'↓',B:'↑',L:'→',R:'←'}[side] : guess && !goal ? '×' : <i/>}
                </button>
              );
            }))}
            {slots.flatMap(r => slots.map(c => {
              const bumper = puzzle.bumpers.get(`${r},${c}`);
              return (
                <div key={r+','+c} className="playfield" style={{gridColumn:c+2,gridRow:r+2}}>
                  {phase !== 'predict' && bumper && <span className="bumper" style={{rotate:bumper === '/' ? '-45deg' : '45deg'}}/>}
                </div>
              );
            }))}
            <svg key={phase} className="pin-route" viewBox={`0 0 ${n+2} ${n+2}`} aria-hidden="true">
              <defs>
                <radialGradient id="chrome" cx=".32" cy=".2" r=".86">
                  <stop stopColor="#fff"/><stop offset=".25" stopColor="#bdf3ff"/>
                  <stop offset=".49" stopColor="#718adc"/><stop offset=".54" stopColor="#363771"/>
                  <stop offset=".78" stopColor="#827fe2"/><stop offset="1" stopColor="#ffe3f9"/>
                </radialGradient>
              </defs>
              {reveal && <path d={route} className="tracer" pathLength={1} fill="none" stroke="#fff2a8" strokeWidth=".06"/>}
              <g key={phase} transform={reveal ? undefined : `translate(${entry.join(' ')})`}>
                {reveal && <animateMotion dur={window.matchMedia('(prefers-reduced-motion: reduce)').matches ? '.01s' : '1.15s'} path={route} fill="freeze" />}
                <circle r=".242" cy=".045" fill="#1d154477"/>
                <circle r=".22" fill="url(#chrome)" stroke="white" strokeWidth=".012" />
                <ellipse cx="-.07" cy="-.114" rx=".08" ry=".04" fill="white" />
              </g>
            </svg>
          </div>
          <div className="flippers" data-fire={reveal}><i/><i/></div>
          {phase === 'memorize' && <div className="study-line" style={{animationDuration:studyMs+'ms'}}/>}
        </div>
        <div className="pin-action">
          {phase === 'memorize' && <button className="btn btn-secondary" onClick={() => { sound.click();setPhase('predict'); }}>
            Hide bumpers
          </button>}
        </div>
      </div>
    </div>
  );
};
