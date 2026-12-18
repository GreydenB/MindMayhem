import { useRef, useState } from 'react';
import { Camera, ChevronRight, Maximize2, X } from 'lucide-react';
import type { GameProps } from '../types/game';
import { usePlay } from './Arena';
import { lens, subject } from './art/wild/photo';
import { LandscapeShot } from './art/Wildlife';
import { habitats, rules, species } from './rules/Wildframe';
import './strategy.css';

export function Wildframe(props: GameProps) {
  const { run, s, send } = usePlay(props, rules, { c: 'capture', p: 'pass' });
  const { guide, shots, index, place } = s;
  const review = s.phase === 'review';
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
                  Quality {photo.quality} · Strategy {photo.merit}/200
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
            <strong>Strategy · {s.album[run.round].merit} / 200</strong>
            <p>
              {s.note} {s.tip || 'Each choice matched the best expected value.'}
            </p>
          </div>
          <details className="outlook">
            <summary>How much is a pass worth?</summary>
            <p>
              With one shot left, use its average quality. With more shots, compare each possible quality with
              the value of another pass. Average the better values using their chances.
            </p>
            <p>
              Each round starts at 200 strategy points. Giving up one point of expected quality costs three
              strategy points.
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
