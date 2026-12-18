import { useLayoutEffect, useRef } from 'react';
import { habitats, species } from '../rules/Wildframe';
import { compose, subject, type Shot } from './wild/photo';
import { prepare } from './wild/renderer';

type Props = { shot: Shot; thumbnail?: boolean; paused?: boolean };

export function LandscapeShot({ shot, thumbnail = false, paused = false }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { seed, place, index, quality } = shot;
  const suspended = useRef(paused);
  useLayoutEffect(() => {
    suspended.current = paused;
  }, [paused]);

  useLayoutEffect(() => {
    const surface = canvas.current!;
    const width = surface.clientWidth * Math.min(2, window.devicePixelRatio);
    // Matching print sizes let the five animation loops reuse one WebGL surface.
    surface.width = thumbnail ? 480 : 5 * Math.round(Math.min(1440, Math.max(800, width)) / 5);
    surface.height = (surface.width * 3) / 5;
    const ctx = surface.getContext('2d', { alpha: false })!;
    const frame = prepare(ctx, compose({ seed, place, index, quality }));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let request = 0,
      visible = false,
      last = 0;
    const interval = 1000 / (frame.accelerated ? (thumbnail ? 16 : 24) : thumbnail ? 10 : 15);

    // The saved shot fixes the subject, light and composition. Only the
    // animal's pose changes, on the same clock in the print and enlargement.
    function draw(time: number) {
      const phase = time * (0.0012 + 0.00012 * (place % 3)) + place + index;
      frame.draw(reduced.matches ? 0.5 : 0.5 + 0.39 * Math.sin(phase) + 0.1 * Math.sin(phase * 2.7));
      last = time;
    }
    function animate(time: number) {
      if (!suspended.current && time - last >= interval) draw(time);
      request = requestAnimationFrame(animate);
    }
    function play() {
      cancelAnimationFrame(request);
      if (visible && !document.hidden && !reduced.matches) request = requestAnimationFrame(animate);
    }
    draw(performance.now());
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      play();
    });
    observer.observe(surface);
    reduced.addEventListener('change', play);
    document.addEventListener('visibilitychange', play);
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', play);
      document.removeEventListener('visibilitychange', play);
      cancelAnimationFrame(request);
      frame.dispose();
    };
  }, [seed, place, index, quality, thumbnail]);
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
