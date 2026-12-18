import { CloudSun, ShieldCheck } from 'lucide-react';
import type { GameProps } from '../types/game';
import { usePlay } from './Arena';
import { range } from './engine';
import { Valley } from './art/Valley';
import {
  assets,
  measures,
  protectedValue,
  readings,
  revised,
  rules,
  spend,
  weatherName,
  type Forecast,
} from './rules/Stormwatch';
import './strategy.css';

function ForecastGrid({ f, mask }: { f: Forecast; mask: number }) {
  return (
    <table className="forecast">
      <caption>Points at risk · Each row is one possible outcome</caption>
      <thead>
        <tr>
          <th>Weather</th>
          <th>Odds</th>
          {assets.map((a) => (
            <th key={a}>{a === 'Instruments' ? 'Gear' : a}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {f.rows.map((row, i) => (
          <tr key={i}>
            <th>{weatherName(row)}</th>
            <td>{row.chance}%</td>
            {row.losses.map((loss, j) => (
              <td data-safe={!!(mask & (1 << j))} key={j}>
                {loss || '–'}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
function names(mask: number) {
  return assets.filter((_, i) => mask & (1 << i)).join(' + ') || 'No new work';
}
export function Stormwatch(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  const review = s.phase === 'review',
    pending = s.phase === 'update';
  const base = s.days[run.round],
    f = pending ? base : s.outlook;
  const selected = s.mask | s.built;
  const actual = f.rows[s.result];
  const left = f.budget - spend(f, s.mask);
  const { best, plans } = s.analysis;
  const choice = plans.find((p) => p.mask === s.mask)!;
  const optimal = best.total - choice.total < 1e-8;
  const expert = base.lasting >= 0;
  const history = run.rng('station log');
  const observations = range(10).map(() => {
    let sample = history.int(100);
    return base.rows.find((row) => (sample -= row.chance) < 0)!.events;
  });
  return (
    <div className="strategy-game station">
      <header>
        <span>
          Day {run.round + 1}/{s.days.length}
        </span>
        <b>{['Laurel Valley', 'Ochre Ridge', 'Blue Harbor'][run.round % 3]}</b>
        <span>{review ? weatherName(actual) : 'Station log'}</span>
      </header>
      <Valley region={run.round} events={actual?.events ?? []} />
      {review ? (
        <>
          <div className="insight storm-report" role="status">
            <strong>{optimal ? 'Best expected protection' : 'Best plan · ' + names(best.mask)}</strong>
            <p>
              {weatherName(actual)} · {protectedValue(actual, selected)} points saved of{' '}
              {protectedValue(actual, 15)} at risk.
            </p>
            <p>
              Expected today · {choice.today.toFixed(2)} saved
              {!optimal && ' vs ' + best.today.toFixed(2) + ' with the best plan'}.
            </p>
            {expert && (
              <p>
                Including future days · {choice.total.toFixed(1)} vs {best.total.toFixed(1)}. Permanent work
                protects the same asset every day.
              </p>
            )}
            {f.rows.length === 2 ? (
              <p>
                {f.rows[0].chance}% × {protectedValue(f.rows[0], best.mask)} at risk = {best.today.toFixed(2)}{' '}
                expected for {names(best.mask).toLowerCase()}.
              </p>
            ) : (
              <p>
                Weight each row by its chance.{' '}
                {optimal
                  ? 'Your plan matched the maximum.'
                  : 'Your plan gave up ' + (best.total - choice.total).toFixed(2) + ' expected points.'}
              </p>
            )}
          </div>
          <ForecastGrid f={f} mask={selected} />
          <button className="commit" onClick={() => send('next')}>
            {run.round + 1 === s.days.length ? 'View results' : 'Next forecast'}
          </button>
        </>
      ) : (
        <>
          <div className="readings">
            {f.rows
              .filter((row) => row.events.length === 1)
              .map(({ events: [event] }) => {
                const chance = f.rows.reduce(
                  (v, row) => v + (row.events.includes(event) ? row.chance : 0),
                  0,
                );
                return (
                  <span key={event}>
                    <b>
                      {readings[event]} · {chance}/100
                    </b>{' '}
                    {observations.filter((events) => events.includes(event)).length}/10 similar days
                  </span>
                );
              })}
          </div>
          <ForecastGrid f={f} mask={selected} />
          {expert && (
            <details className="outlook">
              <summary>Outlook · Permanent work carries forward</summary>
              <p>
                Each update shifts 10% between the first hazard and the joint storm. Both directions are
                equally likely. Future supplies refresh daily.
              </p>
              {s.days.slice(run.round + 1).map((day, i) => (
                <div key={i}>
                  <b>
                    Day {run.round + i + 2} · Permanent {assets[day.lasting]}
                  </b>
                  <ForecastGrid f={day} mask={selected} />
                  <small>Costs in order · {day.costs.join(' / ')}</small>
                </div>
              ))}
            </details>
          )}
          {pending ? (
            <div className="insight">
              <strong>Conflicting stations</strong>
              <p>
                Ridge reports {revised(base, -1).rows[2].chance}% joint risk. Harbor reports{' '}
                {revised(base, 1).rows[2].chance}%. The balloon will confirm one reading.
              </p>
              <button className="commit" onClick={() => send('update')}>
                Read balloon
              </button>
            </div>
          ) : (
            <>
              {f.rows.length > 2 && (
                <small className="station-guide">
                  {f.rows.length === 4
                    ? 'Gauges include joint storms. The combined row already adds both losses.'
                    : 'Compare chance × loss for each row. Supplies refresh tomorrow.'}
                </small>
              )}
              <strong className="supply">
                {expert ? 'Updated · ' : ''}
                {left} of {f.budget} supplies left
              </strong>
              <div className="protections">
                {assets.map((asset, i) => {
                  const flag = 1 << i,
                    built = !!(s.built & flag),
                    picked = !!(s.mask & flag);
                  return (
                    <button
                      key={i}
                      data-asset={i}
                      disabled={built || (!picked && left < f.costs[i])}
                      aria-pressed={picked || built}
                      onClick={() => send(i)}
                    >
                      <ShieldCheck size={17} />
                      <span>
                        {asset}
                        <small>
                          {built ? 'Protected' : measures[i] + (f.lasting === i ? ' · Permanent' : '')}
                        </small>
                      </span>
                      {!built && <b>{f.costs[i]}</b>}
                    </button>
                  );
                })}
              </div>
              <button className="commit" disabled={!s.mask && !s.built} onClick={() => send('commit')}>
                <CloudSun size={18} /> Commit plan
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}
