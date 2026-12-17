import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { rules } from './rules/AnatomyLab';
import './AnatomyLab.css';
import { Specimen } from './art/Specimen';
export function AnatomyLab(props: GameProps) {
  const { run, s, send } = usePlay(props, rules);
  return (
    <Arena
      run={run}
      theme="lab"
      status={'Round ' + (run.round + 1) + ' / 4'}
      prompt={
        s.phase === 'start'
          ? 'New round · clear all charts'
          : s.phase === 'end'
            ? 'Round closed'
            : s.phase === 'move'
              ? 'Switching trays…'
              : 'Choose an unexamined specimen'
      }
    >
      <div
        className="chart-tag"
        key={s.active}
        style={{ borderColor: ['#90ffe4', '#ffbe87', '#d8a5ff'][s.active] }}
      >
        ✚　Patient {['A · Alex', 'B · Billie', 'C · Casey'][s.active]}
      </div>
      <div className="lab-tray" data-lock={s.phase !== 'open'}>
        {s.tray.map((i) => (
          <button disabled={s.phase !== 'open'} key={i} onClick={() => send(i)}>
            <Specimen id={i} />
          </button>
        ))}
      </div>
    </Arena>
  );
}
