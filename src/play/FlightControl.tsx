import type { GameProps } from '../types/game';
import { Arena, Choices, usePlay, pair } from './Arena';
import { rules } from './rules/FlightControl';
import './FlightControl.css';
import { Compass, Gauge } from 'lucide-react';
export function Jet() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path
        fill="#80b2cb"
        d="M43 40L5 63V73L45 61 42 81 28 91V97L50 93 72 97V91L58 81 55 61 95 73V63L57 40Z"
      />
      <path fill="#edfdfb" d="M43 34L5 61V68L46 55H54L95 68V61L57 34Z" />
      <path fill="#ffb06b" d="M10 58L5 61V68L10 67ZM90 58L95 61V68L90 67Z" />
      <path fill="#fff9cb" d="M50 1L41 20 43 68 50 94 57 68 59 20Z" />
      <path fill="#ef8866" d="M50 1V94L57 68 59 20Z" />
      <path fill="#abe2de" d="M5 68L43 41V55ZM95 68L57 41V55Z" />
      <path fill="#f05b4d" d="M50 65L54 88 50 96 46 88Z" />
      <path fill="#295576" d="M44 27Q50 12 56 27L55 35 50 32 45 35Z" />
    </svg>
  );
}
export function FlightControl(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, pair);
  return (
    <Arena
      run={run}
      accent="#96fff4"
      theme="flight-control"
      prompt={
        <div className="flight-instrument" data-mode={s.direction ? 'heading' : 'altitude'}>
          {s.direction ? <Compass aria-hidden size={42} /> : <Gauge aria-hidden size={42} />}
          <div>
            {s.direction ? 'Heading' : 'Altitude'}
            <small>{s.direction ? 'North or south?' : 'Above or below 10,000 ft?'}</small>
          </div>
        </div>
      }
    >
      <div className="flight-scope">
        <span>N</span>
        <div style={{ rotate: s.heading + 'deg' }} key={run.round}>
          <Jet />
        </div>
        <b>{s.alt.toLocaleString('en-US')} ft</b>
      </div>
      <progress max={s.limit} value={s.limit - run.elapsed} />
      <Choices labels={['North / Above', 'South / Below']} send={send} />
    </Arena>
  );
}
