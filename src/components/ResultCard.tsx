import { useRef, useEffect, useState } from 'react';
import { appName, logo, showPngFallback } from '../brand';
import type { Day } from '../play/daily';
import { CATEGORY_MAP } from '../engine/categories';

// Only public results go on the card. No puzzle data, player identifier or input log.
function draw(canvas: HTMLCanvasElement, day: Day, total: number, mark: HTMLImageElement) {
  const c = canvas.getContext('2d')!;
  const bg = c.createLinearGradient(0, 0, 800, 850);
  bg.addColorStop(0, '#3f396b');
  bg.addColorStop(0.55, '#173b52');
  bg.addColorStop(1, '#111b36');
  c.fillStyle = bg;
  c.fillRect(0, 0, 800, 850);
  function text(value: string, x: number, y: number, size: number, color = '#fff9ea', right = false) {
    c.textAlign = right ? 'right' : 'left';
    c.fillStyle = color;
    c.font = '500 ' + size + 'px "Outfit Variable", sans-serif';
    c.fillText(value, x, y);
  }
  function diamond(x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x - r, y);
    c.lineTo(x, y - r * 0.7);
    c.lineTo(x + r, y);
    c.lineTo(x, y + r * 0.7);
    c.closePath();
    c.fill();
  }
  if (mark.naturalWidth) c.drawImage(mark, 58, 46, 44, 44);
  text(appName, mark.naturalWidth ? 114 : 62, 78, 30, '#a0f5dc');
  text(day.date, 738, 78, 25, '#f2e6db', true);
  text('The Daily Five', 58, 185, 76);
  text(total + ' / 500', 60, 268, 55, '#ffdb92');
  day.slots.forEach(({ category, outcome }, i) => {
    const y = 361 + 78 * i,
      { name, color } = CATEGORY_MAP[category];
    diamond(625, 240 - i * 19, 69, color);
    diamond(85, y - 9, 17, color);
    text(name, 130, y, 33);
    text(outcome!.points + ' / 100', 738, y, 32, color, true);
    c.fillStyle = '#ffffff28';
    c.fillRect(60, y + 22, 678, 2);
  });
  text(day.streak + ' day streak', 60, 796, 30, '#ffdb92');
  text('Edition ' + day.version, 738, 796, 24, '#b1d5db', true);
}
export function ResultCard({ day, total }: { day: Day; total: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    const mark = new Image();
    setReady(false);
    mark.src = logo;
    async function render() {
      try {
        await mark.decode();
      } catch {
        showPngFallback(mark);
        await mark.decode().catch(() => {}); // Keep the text if both assets are offline.
      }
      await document.fonts.ready;
      if (active && ref.current) {
        draw(ref.current, day, total, mark);
        setReady(true);
      }
    }
    void render();
    return () => { active = false; };
  }, [day, total]);
  function download() {
    const link = document.createElement('a');
    link.download = appName + '-' + day.date + '.png';
    link.href = ref.current!.toDataURL();
    link.click();
  }
  return (
    <details className="result-card">
      <summary>Result card</summary>
      <canvas ref={ref} width="800" height="850" aria-label={appName + ' · The Daily Five · ' + total + ' out of 500'} />
      <button className="btn btn-secondary" onClick={download} disabled={!ready}>
        Save card
      </button>
    </details>
  );
}
