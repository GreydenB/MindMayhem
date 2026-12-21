import type { GameProps } from '../types/game';
import { Arena, Choices, usePlay, numbers } from './Arena';
import { rules } from './rules/TimeRift';
import './TimeRift.css';
import { Artifact, artifactName } from './art/Artifact';
export function TimeRift(props: GameProps) {
  const { run, s, send } = usePlay(props, rules, numbers),
    learn = run.round < s.n;
  return (
    <Arena
      run={run}
      theme="rift"
      prompt={learn ? 'Remember · ' + (run.round + 1) + ' of ' + s.n : 'Which came ' + s.n + ' turns ago?'}
    >
      <div className="time-wheel" key={run.round}>
        <Artifact id={s.current} />
      </div>
      <div className="artifact-tag">{artifactName(s.current)}</div>
      <div className="relics">
        {run.untimed && learn && (
          <button className="btn btn-primary" onClick={() => send('ready')}>Next object</button>
        )}
        {!learn && (
          <Choices
            labels={s.answers.map((id) => (
              <Artifact key={id} id={id} />
            ))}
            send={send}
          />
        )}
      </div>
    </Arena>
  );
}
