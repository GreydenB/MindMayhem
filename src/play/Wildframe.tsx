import { useRef, useState } from 'react';
import { Camera, ChevronRight, Maximize2, X } from 'lucide-react';
import type { GameProps } from '../types/game';
import { usePlay } from './Arena';
import { lens, subject } from './art/wild/photo';
import { LandscapeShot } from './art/Wildlife';
import { atRisk, habitats, rules, species } from './rules/Wildframe';
import './strategy.css';

function riskNote(s: ReturnType<typeof rules.init>) {
  const quality = s.shots[s.index];
  if (s.wager && quality > s.wager) return `You beat ${s.wager}. Capture now for +5.`;
  if (s.wager) return `Risk taken · Beat ${s.wager} or lose 35–90 points.`;
  if (!atRisk(s)) return '';
  if (quality === Math.max(...s.guide.quality)) return 'Best possible shot. Passing guarantees a penalty.';
  return `Risky pass · Beat ${quality} for +5 or lose 35–90 points.`;
}

export function Wildframe(props: GameProps) {
  const { run, s, send } = usePlay(props, rules, { c: 'capture', p: 'pass' });
  const { guide, shots, index, place } = s;
  const review = s.phase === 'review';
  const print = s.album[run.round];
  const [selected, select] = useState<number>();
  const viewer = useRef<HTMLDialogElement>(null);
  const shot = { seed: run.seed, place, index, quality: shots[index] };
  if (s.phase === 'album')
    return (
      <div className="strategy-game scrapbook">
        <header>
          Wildframe <b>Field notes · 05 / 05</b>
        </header>
        <h2>The five habitats</h2>
        <div className="prints">
          {s.album.map((photo, i) => (
            <figure key={photo.place}>
              <button
                className="print-preview"
                aria-label={'Enlarge ' + species[subject({ ...photo, seed: run.seed })]}
                onClick={() => {
                  select(i);
                  viewer.current?.showModal();
                }}
              >
                <LandscapeShot
                  shot={{ ...photo, seed: run.seed }}
                  thumbnail
                  paused={selected !== undefined}
                />
                <Maximize2 size={14} />
              </button>
              <figcaption>
                <b>
                  {i + 1} · {species[subject({ ...photo, seed: run.seed })]}
                </b>
                <span>{habitats[photo.place]}</span>
                <small>
                  Quality {photo.quality} · Score {photo.merit}/200
                </small>
              </figcaption>
            </figure>
          ))}
        </div>
        <dialog
          ref={viewer}
          className="wild-print"
          aria-label="Enlarged print"
          onClick={() => viewer.current?.close()}
          onClose={() => select(undefined)}
        >
          {selected !== undefined && (
            <>
              <LandscapeShot shot={{ ...s.album[selected], seed: run.seed }} />
              <footer>
                <b>
                  {species[subject({ ...s.album[selected], seed: run.seed })]} ·{' '}
                  {habitats[s.album[selected].place]}
                </b>
                <button aria-label="Close photograph">
                  <X size={21} />
                </button>
              </footer>
            </>
          )}
        </dialog>
        <button className="commit" onClick={() => send('finish')}>
          View results · {run.points} points
        </button>
      </div>
    );
  return (
    <div className="strategy-game wildframe">
      <header>
        <span>Round {run.round + 1} / 5</span>
        <b>{habitats[place]}</b>
        <span>{shots.length - index - 1} left</span>
      </header>
      <div
        className={'viewfinder' + (review ? ' exposed' : '')}
        data-facing={lens(shot).flip === 1 ? 'right' : 'left'}
        key={index + '-' + run.round}
      >
        <LandscapeShot shot={shot} />
        <span>
          {species[subject(shot)]} · {index + 1}/{shots.length}
        </span>
        <strong className="photo-quality">
          <small>Quality</small>
          {shots[index]}
        </strong>
      </div>
      {review ? (
        <>
          <div className="contact-sheet" aria-label="All opportunities">
            {shots.map((x, i) => (
              <span key={i} data-state={i < index ? 'passed' : i === index ? 'kept' : 'unseen'}>
                {x}
              </span>
            ))}
          </div>
          <small>
            Passed · <b>Captured</b> · Later shots
          </small>
          <div className="insight" role="status">
            <strong>Habitat score · {print.merit} / 200</strong>
            <span>
              Planning {print.planning}/90 · Photo {print.photoPoints}/105
              {print.risk !== 0 && (
                <b className={print.risk > 0 ? 'risk-win' : 'risk-loss'}>
                  {' · Risk '}{print.risk > 0 ? '+' : '−'}{Math.abs(print.risk)}
                </b>
              )}
            </span>
            <p>{s.note}</p>
          </div>
          <details className="outlook">
            <summary>How is my score calculated?</summary>
            <p>
              With one shot left, use its average quality. With more shots, compare each possible quality with
              the value of another pass. Average the better values using their chances.
            </p>
            <p>
              Planning starts at 90. Capturing below the value of waiting costs two points per quality point.
              Photo points scale to 105 for the best quality in this light.
            </p>
            <p>
              Passing a shot above the value of waiting puts it at risk. Beat the highest such shot for +5.
              A tie costs 35 points. Each quality point below it costs two more, up to a total penalty of 90.
            </p>
          </details>
          <button className="commit" onClick={() => send('next')}>
            {run.round === 4 ? 'Open scrapbook' : 'Next habitat'} <ChevronRight size={16} />
          </button>
        </>
      ) : (
        <>
          <div className="field-odds">
            <b>{guide.title}</b>
            <p>{guide.note}</p>
            <div className="odds">
              {guide.quality.map((x, i) => (
                <span key={x}>
                  <b>{x}</b>
                  <i style={{ width: guide.weights[i] * 2 + '%' }} />
                  {guide.weights[i]}%
                </span>
              ))}
            </div>
            <small>Quality and chance per sighting · The last shot is automatic</small>
            <small className="risk-note" role="status">{riskNote(s)}</small>
          </div>
          <div className="strategy-actions">
            <button className="pass" onClick={() => send('pass')}>
              {index === shots.length - 2 ? 'Take last shot' : 'Pass'}
            </button>
            <button className="commit" onClick={() => send('capture')}>
              <Camera size={19} /> Capture
            </button>
          </div>
        </>
      )}
    </div>
  );
}
