import type { GameProps } from '../types/game';
import { Arena, usePlay, compass } from './Arena';
import { rules } from './rules/BeaconRush';
import './BeaconRush.css';
import { useState } from 'react';
export function BeaconRush(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, compass);
  const [alt, setAlt] = useState(false);
  const hue = alt ? (s.brightness ? 205 : 40) : s.brightness ? 355 : 148;
  return (
    <Arena
      run={run}
      theme="beacons"
      prompt={alt ? 'Blue · brightest　 Amber · largest' : 'Red · brightest　 Green · largest'}
    >
      <div className="light-panel plinth" key={run.round}>
        {s.light.map((l, i) => (
          <button key={i} aria-label={['Up', 'Right', 'Down', 'Left'][i]} onClick={() => send(i)}>
            <i
              style={{
                width: 88 - (3 - s.size[i]) * 14 * s.gap + '%',
                background: 'hsl(' + hue + ' 55% ' + (65 - (3 - l) * 13 * s.gap) + '%)',
              }}
            />
          </button>
        ))}
      </div>
      <button className="palette-choice" onClick={() => setAlt(!alt)}>
        {alt ? 'Use red and green' : 'Use blue and amber'}
      </button>
    </Arena>
  );
}
