import type { GameProps } from '../types/game';
import { Arena, Choices, usePlay, numbers } from './Arena';
import { range } from './engine';
import { rules } from './rules/Crosswire';
import './Crosswire.css';
export function Crosswire(props: GameProps) {
  const { run, s, send } = usePlay(props, rules, { ...numbers, '5': '4', '6': '5' });
  return (
    <Arena run={run} theme="counting" accent="#a1ffed" prompt="How many digits?">
      <div className="count-track" key={run.round}>
        {range(s.count).map((i) => (
          <span
            key={i}
            style={{ transform: 'translateY(' + s.offsets[i] + '%)', backgroundColor: ['#ff9c88', '#85efd1', '#e2adfe', '#91d8ff', '#ffda78'][s.tint] }}
          >
            {s.digit}
          </span>
        ))}
      </div>
      <Choices labels={range(s.options).map(i => String(i + 1))} send={send} />
    </Arena>
  );
}
