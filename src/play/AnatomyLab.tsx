import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { rules } from './rules/AnatomyLab';
import './AnatomyLab.css';
import { Specimen } from './art/Specimen';
import { Diner } from './art/Diner';

const patients = [
  { label: 'Patient A', name: 'Alex', color: '#90ffe4' },
  { label: 'Patient B', name: 'Billie', color: '#ffbe87' },
  { label: 'Patient C', name: 'Casey', color: '#d8a5ff' },
];

export function AnatomyLab(props: GameProps) {
  const { run, s, send } = usePlay(props, rules);
  const patient = patients[s.active];
  const columns = Math.ceil(Math.sqrt(s.tray.length));
  const rows = Math.ceil(s.tray.length / columns);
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
      <div className="chart-tag" key={s.active} style={{ color: patient.color }}>
        <Diner seat={s.active} />
        <div aria-live="polite">
          {patient.label}
          <strong>{patient.name}</strong>
        </div>
      </div>
      <div className="lab-board">
        <div
          className="lab-tray"
          data-lock={s.phase !== 'open'}
          style={{
            gridTemplateColumns: 'repeat(' + columns + ', minmax(0, 1fr))',
            width: 'min(100%, (100cqh - 18px) * ' + columns + ' / ' + rows + ', ' + (columns * 156) + 'px)',
          }}
        >
          {s.tray.map((i) => (
            <button disabled={s.phase !== 'open'} key={i} onClick={() => send(i)}>
              <Specimen id={i} />
            </button>
          ))}
        </div>
      </div>
    </Arena>
  );
}
