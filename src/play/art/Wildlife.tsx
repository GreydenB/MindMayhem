import { useLayoutEffect, useRef } from 'react';
import { habitats, species } from '../rules/Wildframe';
import { compose, subject, type Shot } from './wild/photo';
import { render } from './wild/renderer';

export type Negatives = Map<number, HTMLCanvasElement>;

export function LandscapeShot({
  shot,
  still,
  negatives,
}: {
  shot: Shot;
  still: boolean;
  negatives: Negatives;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { seed, place, index, quality } = shot;
  useLayoutEffect(() => {
    const surface = canvas.current!;
    const ctx = surface.getContext('2d', { alpha: false })!;
    const print = negatives.get(place);
    if (print) {
      if (print !== surface) {
        surface.width = print.width;
        surface.height = print.height;
        ctx.drawImage(print, 0, 0);
      }
      return;
    }
    // Keep the exact exposed animation frame. If a replay begins in the
    // scrapbook, the shot seed reconstructs its composition instead.
    if (!still || !surface.width) {
      const width = Math.min(1440, Math.max(800, surface.clientWidth * Math.min(2, window.devicePixelRatio)));
      surface.width = 5 * Math.round(width / 5);
      surface.height = (surface.width * 3) / 5;
      const data = compose({ seed, place, index, quality });
      const accelerated = render(ctx, data, 0.5);
      if (!still && accelerated && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        let frame: number,
          prev = 0;
        const start = performance.now();
        function animate(time: number) {
          if (!document.hidden && time - prev >= 1000 / 24) {
            const phase = (time - start) * (0.0012 + 0.00012 * (place % 3));
            const pose = 0.5 + 0.39 * Math.sin(phase) + 0.1 * Math.sin(phase * 2.7);
            if (!render(ctx, data, pose)) return;
            prev = time;
          }
          frame = requestAnimationFrame(animate);
        }
        frame = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frame);
      }
    }
    if (still) negatives.set(place, surface);
  }, [seed, place, index, quality, still, negatives]);
  return (
    <canvas
      ref={canvas}
      className="scene-art"
      width={0}
      height={0}
      role="img"
      aria-label={species[subject(shot)] + ' in the ' + habitats[place]}
    />
  );
}
