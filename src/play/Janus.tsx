import type { GameProps } from '../types/game';
import { Arena, Choices, usePlay, pair } from './Arena';
import { rules } from './rules/Janus';
import './Janus.css';
export function Janus(props: GameProps) {
  const { run, s, send } = usePlay(props, rules, { ...pair, y: '0', n: '1' });
  return (
    <Arena run={run} theme="janus" prompt="Answer the lit question">
      <div className="gatehouse">
        {['Even number of letters?', 'Starts with a vowel?'].map((label, i) => (
          <div key={i} className="word-gate" data-lit={s.top === (i === 0)}>
            <span>{label}</span>
            <b key={run.round}>{s.top === (i === 0) ? s.word : '◇'}</b>
          </div>
        ))}
        {!run.untimed && <i style={{ scale: Math.max(0, 1 - run.elapsed / s.limit) + ' 1' }} />}
      </div>
      <Choices send={send} labels={['Yes', 'No']} />
    </Arena>
  );
}
