import { useLayoutEffect, useRef, useState } from 'react';
import { Check, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { GameProps } from '../types/game';
import { numbers, usePlay } from './Arena';
import { buildVillage } from './art/parallax/town';
import { camera, project, render } from './art/parallax/camera';
import { rules, places, questions, descent, type Village } from './rules/Parallax';
import './Parallax.css';

// Project a level ray through the traveler's hat. The arrow is always
// on top, including when the traveler faces the overhead camera.
function bearing(town: Village) {
  const p = town.people[town.answer];
  const cam = camera(town, town.answer, 0);
  function screen(x: number, z: number) {
    const [u, v, d] = project(cam, x, 1.58, z);
    return [400 * (1 + u / d), 250 * (1 - v / d)];
  }
  const [x, y] = screen(p.x, p.z);
  const [a, b] = screen(p.x + Math.sin(p.yaw), p.z - Math.cos(p.yaw));
  return { x, y, angle: Math.atan2(b - y, a - x) * 180 / Math.PI };
}

function Bearing({ x, y, angle }: ReturnType<typeof bearing>) {
  return (
    <svg viewBox="0 0 800 500" aria-hidden="true">
      <g transform={`translate(${x} ${y}) rotate(${angle})`}>
        <circle className="parallax-traveler" r="21" fill="none" stroke="#522947" strokeWidth="5" />
        <circle r="21" fill="none" stroke="#fff099" strokeWidth="3" />
        <path
          d="M19 -6H38V-15L64 0 38 15V6H19Z"
          fill="#ffc628"
          stroke="#51213d"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M21 -3H41V-10L57 0" fill="none" stroke="#fff499" strokeWidth="3" />
      </g>
    </svg>
  );
}

type ViewsProps = {
  town: Village;
  picked: number;
  start: number;
  snapshot?: number;
  choose: (i: number) => void;
};
function Views({ town, picked, start, snapshot, choose }: ViewsProps) {
  const main = useRef<HTMLCanvasElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const world = useRef<ReturnType<typeof buildVillage> | null>(null);
  const accelerated = useRef(false);
  const locked = picked !== -1;
  const [zoomed, setZoom] = useState(false);
  const arrow = bearing(town);
  const zoom = zoomed && !locked;
  const origin = (fraction: number) => Math.max(0, Math.min(100, 200 * fraction - 50)) + '%';
  useLayoutEffect(() => {
    setZoom(false);
    const scene = buildVillage(town);
    world.current = scene;
    const views = strip.current!.querySelectorAll('canvas');
    views.forEach((canvas, i) => {
      accelerated.current = render(canvas, scene, camera(town, i, 1));
    });
    const screen = main.current!;
    const width = accelerated.current ? (matchMedia('(max-width: 480px)').matches ? 800 : 1120) : 640;
    screen.width = width;
    screen.height = (width * 5) / 8;
    render(screen, scene, camera(town, town.answer, 0));
  }, [town]);

  useLayoutEffect(() => {
    if (!locked) return;
    const skip = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let id = 0,
      last = -Infinity;
    function draw(now: number) {
      const t = skip ? 1 : Math.min(1, Math.max(0, ((snapshot ?? now) - start) / descent));
      if (now - last >= (accelerated.current ? 15 : 90) || t === 1) {
        render(main.current!, world.current!, camera(town, town.answer, t));
        last = now;
      }
      if (t < 1 && snapshot === undefined) id = requestAnimationFrame(draw);
    }
    draw(performance.now());
    return () => cancelAnimationFrame(id);
  }, [town, locked, start, snapshot]);
  return (
    <>
      <div className="parallax-world">
        <div style={zoom ? {
          transform: 'scale(2)',
          transformOrigin: origin(arrow.x / 800) + ' ' + origin(arrow.y / 500),
        } : undefined}>
          <canvas ref={main} aria-label={locked ? 'View from the gold traveler' : 'City from above'} />
          {!locked && <Bearing {...arrow} />}
        </div>
        {!locked && snapshot === undefined && (
          <button
            className="parallax-zoom"
            aria-pressed={zoom}
            onClick={() => setZoom(!zoom)}
            aria-label={zoom ? 'Show the whole city' : 'Zoom in on the gold traveler'}
          >
            {zoom ? <ZoomOut /> : <ZoomIn />}
          </button>
        )}
      </div>
      <div className="parallax-views" ref={strip}>
        {[0, 1, 2, 3].map((i) => {
          const correct = locked && i === town.answer;
          const miss = locked && !correct && picked === i;
          return (
            <button
              key={i}
              disabled={locked}
              onClick={() => choose(i)}
              aria-label={'View ' + (i + 1)}
              className={correct ? 'match' : miss ? 'miss' : ''}
            >
              <canvas width="496" height="310" aria-hidden="true" />
              <b>
                {i + 1}
                {correct ? <Check size={17} /> : miss ? <X size={17} /> : null}
              </b>
            </button>
          );
        })}
      </div>
    </>
  );
}

export function Parallax(props: GameProps) {
  const { run, s, send, clockStart } = usePlay(props, rules, numbers);
  const locked = s.picked !== -1;
  return (
    <div className="parallax">
      <header>
        <span>
          View{' '}
          <b>
            {run.round + 1} / {questions}
          </b>
        </span>
        {run.untimed
          ? <strong aria-live="polite">Mistakes left {run.mistakesLeft}</strong>
          : <strong>{run.progressive ? 'Tier ' + run.level + '/10' : places[s.town.theme]}</strong>}
        <span>
          Score <b>{run.points}</b>
        </span>
      </header>
      <h2 role="status">
        {locked ? (
          (run.good ? 'Correct!' : 'Look again.') + ' The traveler sees view ' + (s.town.answer + 1) + '.'
        ) : (
          <>
            What does the <em>gold traveler</em> see?
          </>
        )}
      </h2>
      <Views
        town={s.town}
        picked={s.picked}
        choose={send}
        start={run.flashAt + (props.demo ? 0 : clockStart)}
        snapshot={props.demo?.elapsed}
      />
    </div>
  );
}
