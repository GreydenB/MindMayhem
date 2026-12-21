import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { rules, tools, pieces } from './rules/WoodenMemory';
import './WoodenMemory.css';
import { carve } from './art/carve';
import { sound } from '../engine/sound';
export function Joinery({ i = 0 }: { i?: number }) {
  if (i === 0) {
    const { sweep } = carve(0.56, 0.34, 46);
    const oak = ['#ffe5a4', '#ffbe72', '#e78c4b', '#af5340', '#733551'] as const;
    const rail = (x: number, y: number, z: number, w: number, h: number, d: number) =>
      sweep(
        [
          [y, w * 0.707, d * 0.707, x, z],
          [y + h, w * 0.707, d * 0.707, x, z],
        ],
        oak,
        4,
      );
    return (
      <svg viewBox="0 0 100 96">
        <g transform="translate(50 3)">
          {rail(20, 1, -18, 7, 81, 7)}
          {rail(-20, 1, -18, 7, 81, 7)}
          {rail(0, 3, -18, 40, 12, 6)}
          {rail(0, 22, -18, 40, 6, 5)}
          {rail(20, 60, 0, 4, 5, 36)}
          {rail(-20, 60, 0, 4, 5, 36)}
          {rail(20, 42, 18, 7, 40, 7)}
          {rail(-20, 42, 18, 7, 40, 7)}
          {rail(0, 40, 2, 53, 8, 46)}
        </g>
      </svg>
    );
  }
  const top = [49, 28, 29, 39, 17, 44, 28, 14][i],
    depth = [9, 10, 9, 10, 54, 9, 19, 58][i],
    width = [53, 74, 74, 48, 65, 76, 78, 64][i];
  return (
    <svg viewBox="0 0 100 96">
      <g transform={'translate(' + (50 - width / 2) + ' ' + top + ')'}>
        {i <= 3 &&
          i !== 2 &&
          [3, width - 12].map((x) => <path key={x} fill="#aa6043" d={`M${x} 3h10v${81 - top}h-10Z`} />)}
        <path fill="#ffcf86" d={`M0 0l12 -10h${width}l-12 10Z`} />
        <path fill="#af583a" d={`M${width} 0l12 -10v${depth}l-12 10Z`} />
        <rect width={width} height={depth} fill="#e79255" />
        {[1, 3].includes(i) && (
          <path fill="#8f503c" d={'M' + width + ' ' + depth + 'l7 -6v' + (76 - top - depth) + 'h-7Z'} />
        )}
        {[4, 7].includes(i) && (
          <path fill="none" stroke="#a24b3d" strokeWidth="2" d="M16 2V51M32 2V51M48 2V51" />
        )}
        {i === 2 && <path fill="#be6449" d="M3 9H24L3 28ZM51 9H72L72 28Z" />}
        {i === 4 && <path d="M5 4L60 50M5 50L60 4" stroke="#ffcb88" strokeWidth="7" />}
        <path d={'M5 5h' + width * 0.66} stroke="#fbbc7c" strokeWidth="2" />
      </g>
    </svg>
  );
}
export function WoodenMemory(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  return (
    <Arena
      run={run}
      theme="woodshop"
      status={'Order ' + (run.round + 1) + (run.untimed ? '/4' : '/4 · Misses ' + s.errors + '/3')}
      prompt={
        s.phase === 'plan'
          ? 'Study the work order'
          : s.phase === 'done'
            ? s.errors >= 3
              ? 'Order failed — moving on'
              : 'Order finished'
            : 'Step ' + (s.index + 1) + ' of ' + s.steps.length
      }
    >
      {s.phase === 'plan' ? (
        <>
          <ol className="work-order">
            {s.steps.map(([a, b]) => (
              <li key={b}>
                {tools[a]} the {pieces[b].toLowerCase()}
              </li>
            ))}
          </ol>
          <button className="action" onClick={() => send('ready')}>
            Close order
          </button>
        </>
      ) : (
        <>
          <div className="tools">
            {tools.map((tool, i) => (
              <button
                key={tool}
                aria-pressed={i === s.tool}
                onClick={() => {
                  sound.tone(260 + i * 47, 0.08, 'triangle');
                  send('t' + i);
                }}
              >
                {tool}
              </button>
            ))}
          </div>
          <div className="workbench">
            {s.objects.map((i) => (
              <button
                key={i}
                disabled={s.tool < 0}
                data-hit={s.last === i && run.now - run.flashAt < 450}
                onClick={() => send(i)}
              >
                <Joinery i={i} />
                {pieces[i]}
              </button>
            ))}
          </div>
        </>
      )}
    </Arena>
  );
}
