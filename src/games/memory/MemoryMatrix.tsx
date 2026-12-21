import type { GameProps } from '../../types/game';
import { usePlay } from '../../play/Arena';
import { rules } from '../../play/rules/Tricks';
export function MemoryMatrix(props: GameProps) {
  const { s, run, send: handleCellClick } = usePlay(props, rules);
  const { phase, board, trialErrors, tileCount, picked } = s,
    score = run.points,
    trial = run.round + 1,
    TOTAL_TRIALS = 8;
  return (
    <div>
      <div className="game-hud">
        <div className="hud-item">
          <span className="hud-label">{run.progressive ? 'Tier ' + run.level + ' · Trial' : 'Trial'}</span>
          <span className="hud-val">
            {trial} / {TOTAL_TRIALS}
          </span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Tiles</span>
          <span className="hud-val">{tileCount}</span>
        </div>
        <div className="hud-item">
          <span className="hud-label">Score</span>
          <span className="hud-val" style={{ color: '#3b82f6' }}>
            {score}
          </span>
        </div>
      </div>

      <div className="game-stage" style={{ gap: 18 }}>
        <div className="cue">
          {phase === 'show'
            ? 'Memorize the highlighted tiles...'
            : phase === 'recall'
              ? 'Click all tiles that lit up!'
              : trialErrors === 0
                ? 'Clean sweep! Expanding next grid...'
                : 'Reviewing missed tiles...'}
        </div>

        <div
          className="slab matrix"
          style={{ gridTemplateColumns: `repeat(${board.gridSize},minmax(0,1fr))` }}
        >
          {Array.from({ length: board.gridSize * board.gridSize }).map((_, idx) => {
            const isTarget = board.targets.has(idx);
            const isPicked = picked.has(idx);

            let bg = '#444979';
            let border = '1px solid rgba(148,163,184,0.2)';
            if (phase === 'show' && isTarget) {
              bg = '#ffbc65';
              border = '2px solid #ffe4b2';
            } else if (isPicked && isTarget) {
              bg = '#10b981';
              border = '2px solid #a7f3d0';
            } else if (isPicked && !isTarget) {
              bg = '#ef4444';
              border = '2px solid #fca5a5';
            } else if (phase === 'review' && isTarget && !isPicked) {
              bg = 'rgba(56,189,248,0.35)';
              border = '2px dashed #38bdf8';
            }

            return (
              <button
                key={idx}
                aria-label={`Tile ${idx + 1}`}
                data-lit={phase === 'show' && isTarget}
                onClick={() => handleCellClick(idx)}
                disabled={phase !== 'recall' || isPicked}
                style={{
                  background: bg,
                  border,
                  transition: 'background 0.14s ease',
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
