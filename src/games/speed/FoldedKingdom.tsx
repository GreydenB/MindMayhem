import { memo, useCallback, useEffect, useRef, type CSSProperties } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw, RotateCw } from 'lucide-react';
import { usePlay } from '../../play/Arena';
import { kingdomRules, TURN_MS, FOLD_MS, type Fold } from '../../play/rules/Kingdom';
import type { GameProps } from '../../types/game';

import { EstateModel, Miniature, TownPaths } from './KingdomArt';
import { directions, type Kingdom, type Terrace } from './kingdomGeometry';

const arrows = { left: ArrowLeft, right: ArrowRight, up: ArrowUp, down: ArrowDown };

function Arcade({ cols }: { cols: number }) {
  return (
    <svg className="kingdom-arcade" viewBox={`0 0 ${100 * cols} 95`} aria-hidden="true">
      {Array.from({ length: cols }, (_, i) => (
        <g key={i} transform={`translate(${100 * i} 0)`}>
          <path fill="var(--wall)" d="M0 0H101V82H82V58A31 31 0 0 0 20 58V82H0Z" />
          <path fill="var(--shade)" d="M18 80V57A32 32 0 0 1 82 57V80L72 72V58A26 26 0 0 0 20 58V80Z" />
          <path fill="var(--trim)" d="M0 0H101V8H0ZM0 14H101V17H0ZM0 70H21V77H0ZM79 70H101V77H79Z" />
          <path fill="var(--shade)" d="M0 8H101V14H0ZM0 77H21V82H0ZM79 77H101V82H79Z" />
          <path fill="#ffe7ab" d="M10 23L14 31 10 39 6 31ZM90 23L94 31 90 39 86 31Z" />
        </g>
      ))}
    </svg>
  );
}

function MoveGuide({ board, phase }: { board: Kingdom; phase?: Fold['phase'] }) {
  const Arrow = arrows[board.direction];
  const Rotate = board.turn < 0 ? RotateCcw : RotateCw;
  const turning = board.turn !== 0;
  const folding = !turning || phase === 'folding';
  const sense = board.turn < 0 ? 'counterclockwise' : 'clockwise';
  return (
    <div className="kingdom-guide">
      {turning && (
        <>
          <div className="kingdom-step turn" aria-current={!folding ? 'step' : undefined}>
            <Rotate aria-hidden="true" />
            <div>
              <strong>Turn glass {Math.abs(board.turn)}°</strong> <small>{sense}</small>
            </div>
          </div>
          <span className="kingdom-then">then</span>
        </>
      )}
      <div className="kingdom-step" aria-current={folding ? 'step' : undefined}>
        <Arrow aria-hidden="true" />
        <strong>
          Fold {turning ? '' : 'glass '}
          {board.direction}
        </strong>
      </div>
    </div>
  );
}

function plotName(piece: Terrace[number]) {
  return piece && typeof piece === 'object' ? piece.kind : piece;
}

// One model spans the entire parcel, while every covered cell remains in the
// grid for picking, collision detection, and screen-reader coordinates.
function Estates({ plots, size }: { plots: Terrace; size: number }) {
  return plots.map((plot, index) => {
    if (!plot || typeof plot === 'string' || index !== plot.origin) return null;
    const { kind, width, height } = plot;
    return (
      <div
        className={`kingdom-estate ${kind}`}
        key={index}
        aria-hidden="true"
        data-footprint={`${width}x${height}`}
        style={{
          gridColumn: `${(index % size) + 1} / span ${width}`,
          gridRow: `${Math.floor(index / size) + 1} / span ${height}`,
        }}
      >
        <EstateModel kind={kind} vertical={height > width} />
      </div>
    );
  });
}

const KingdomBoard = memo(function KingdomBoard({
  board,
  fold,
  onPlace,
}: {
  board: Kingdom;
  fold: Fold | null;
  onPlace: (tile: number) => void;
}) {
  const { size, direction, town, glass, landed, turn } = board;
  const TurnArrow = turn < 0 ? RotateCcw : RotateCw;
  const { dx, dy } = directions[direction];
  const settled = fold?.phase === 'settled';
  const style = {
    '--count': size,
    '--dx': dx,
    '--dy': dy,
    '--turn': turn + 'deg',
    '--turn-time': TURN_MS + 'ms',
    '--fold-time': FOLD_MS + 'ms',
  } as CSSProperties;
  const where = (i: number) => `row ${Math.floor(i / size) + 1}, column ${(i % size) + 1}`;

  return (
    <div
      className="kingdom-table"
      data-axis={dx ? 'vertical' : 'horizontal'}
      data-direction={direction}
      data-phase={fold?.phase ?? 'open'}
      style={style}
    >
      <div className="kingdom-view">
        <div className="kingdom-board">
          <div className="kingdom-pan">
            <div
              className="kingdom-terrace town"
              role="group"
              aria-label={settled ? 'Folded town' : 'Town terrace'}
            >
              <div className="kingdom-floor">
                {town.map((piece, i) => {
                  const selected = fold?.tile === i;
                  const arrival = settled ? landed[i] : null;
                  const building = piece ?? arrival;
                  if (!settled && !piece) {
                    return (
                      <button
                        key={i}
                        className={`kingdom-tile${selected ? ' selected' : ''}`}
                        aria-label={`Place pavilion in ${where(i)}`}
                        disabled={!!fold}
                        onClick={() => onPlace(i)}
                      >
                        <span className="kingdom-diamond" />
                        <span className="kingdom-stand">
                          <Miniature kind="pavilion" />
                        </span>
                      </button>
                    );
                  }

                  const large = building && typeof building === 'object';
                  const result = selected ? (fold.safe ? ' fit' : ' collision') : '';
                  const label =
                    [selected && 'pavilion', plotName(building)].filter(Boolean).join(' and ') || 'Garden';
                  return (
                    <div
                      key={i}
                      className={`kingdom-tile${result}`}
                      data-arrival={!!arrival}
                      data-estate={large ? building.kind : undefined}
                      role="img"
                      aria-label={`${label}, ${where(i)}`}
                    >
                      {settled && !large && <TownPaths index={i} />}
                      {(selected || (building && !large)) && (
                        <span className="kingdom-stand">
                          {selected && <Miniature kind="pavilion" />}
                          {typeof building === 'string' && <Miniature kind={building} />}
                        </span>
                      )}
                      {!selected && !building && <span className="kingdom-garden" />}
                    </div>
                  );
                })}
                <Estates plots={town} size={size} />
                {settled && <Estates plots={landed} size={size} />}
              </div>
              <Arcade cols={size} />
            </div>

            <div className="kingdom-arm">
              <div
                className="kingdom-terrace kingdom-glass"
                role="group"
                aria-label="Glass terrace"
                aria-hidden={settled}
              >
                <div className="kingdom-floor">
                  {!settled &&
                    glass.map((piece, i) => (
                      <div
                        className="kingdom-tile"
                        key={i}
                        role="img"
                        data-estate={piece && typeof piece === 'object' ? piece.kind : undefined}
                        aria-label={`${plotName(piece) ?? 'Empty'}, ${where(i)}`}
                      >
                        {typeof piece === 'string' && (
                          <span className="kingdom-stand">
                            <Miniature kind={piece} />
                          </span>
                        )}
                      </div>
                    ))}
                  {!settled && <Estates plots={glass} size={size} />}
                </div>
                {turn !== 0 && !settled && (
                  <span className="kingdom-turn-mark" aria-hidden="true">
                    <TurnArrow />
                  </span>
                )}
              </div>
            </div>
            <div className="kingdom-hinge" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
          </div>
        </div>
        {settled && fold.safe && (
          <div className="kingdom-burst" aria-hidden="true">
            {Array.from({ length: 18 }, (_, i) => (
              <i
                key={i}
                style={
                  {
                    '--angle': i * 20 + 'deg',
                    '--reach': 39 + (i % 4) * 8 + 'cqw',
                  } as CSSProperties
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

export function FoldedKingdom(props: GameProps) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { s, run, send } = usePlay(props, kingdomRules(!props.challenge && reduced));
  const { board } = s,
    fold = s.fold && reduced ? { ...s.fold, phase: 'settled' as const } : s.fold;
  const level = run.progressive ? run.level : run.tier + run.round,
    points = 110 + (run.level + run.round) * 15,
    score = run.points,
    timeLeft = run.remaining / 1000;
  const game = useRef<HTMLDivElement>(null);
  const settled = fold?.phase === 'settled';
  useEffect(() => {
    if (run.round && document.activeElement === document.body) game.current?.focus({ preventScroll: true });
  }, [level]);
  const place = useCallback((i: number) => send(i), [board]);
  return (
    <div className="kingdom" ref={game} tabIndex={-1}>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">{run.untimed ? 'Round' : 'Time'}</span>
          <span className="hud-val">
            {run.untimed ? run.roundNumber + '/' + run.rules.rounds : timeLeft.toFixed(1) + 's'}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">{run.untimed ? 'Mistakes left' : run.progressive ? 'Tier' : 'Kingdom'}</span>
          <span className="hud-val">{run.untimed ? run.mistakesLeft : level}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val">{score}</span>
        </div>
      </div>
      <div className="kingdom-stage">
        <div className="kingdom-prompt" role="status">
          {settled ? (
            <>
              <Miniature kind="pavilion" />
              <div>
                <h2>{fold.safe ? `Perfect fold!  +${points}` : 'That spot is taken'}</h2>
                <p>
                  {fold.safe
                    ? 'The gold tile marks your pavilion.'
                    : `The ${plotName(board.landed[fold.tile])} landed on your tile.`}
                </p>
              </div>
            </>
          ) : (
            <MoveGuide board={board} phase={fold?.phase} />
          )}
        </div>
        <KingdomBoard board={board} fold={fold} onPlace={place} />
        <div className="kingdom-foot">
          {settled ? (
            'Next kingdom…'
          ) : (
            <div className="kingdom-placement">
              <Miniature kind="pavilion" />
              {fold
                ? fold.phase === 'turning'
                  ? 'Turning the glass…'
                  : 'Folding the glass…'
                : `Choose a diamond on the ${directions[board.direction].town}.`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
