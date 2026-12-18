import { memo, useEffect, useRef } from 'react';
import { Check, X, ArrowRight, Flame, Link2, Unlink2, Flag } from 'lucide-react';
import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { range } from './engine';
import { rules, streakTarget, levelCount } from './rules/RuneForge';
import { laws, tiers, type RuneData } from './rules/runeLaws';
import type { Experiment } from './rules/runeEvidence';
import { Rune, Anvil, description } from './art/Rune';
import './RuneForge.css';

const Furnace = memo(function Furnace({ stone }: { stone: RuneData }) {
  return (
    <figure className="forge-furnace">
      <div className="forge-embers" aria-hidden="true">
        {range(7).map((i) => (
          <i key={i} />
        ))}
      </div>
      <Rune stone={stone} />
      <Anvil />
      <figcaption>{description(stone)}</figcaption>
    </figure>
  );
});

const LogEntry = memo(function LogEntry({ entry, index }: { entry: Experiment; index: number }) {
  return (
    <li data-compatible={entry.compatible}>
      <Rune stone={entry.left} />
      <Rune stone={entry.right} />
      <div>
        <strong>
          {entry.compatible ? <Check /> : <X />}
          {entry.compatible ? 'Compatible' : 'Incompatible'}
        </strong>
        <small>
          {entry.example ? 'Example ' : 'Comparison '}
          {index}
        </small>
      </div>
    </li>
  );
});

function History({ entries, examples }: { entries: Experiment[]; examples: number }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = 0;
  }, [entries.length]);
  return (
    <section className="forge-log" aria-label="Experiment history">
      <h3>
        Experiment history <span>{entries.length}</span>
      </h3>
      <ol tabIndex={0} ref={list} aria-label="Newest comparison first">
        {entries.map((_, i) => {
          const k = entries.length - i - 1;
          return <LogEntry key={k} entry={entries[k]} index={k + 1 - (k < examples ? 0 : examples)} />;
        })}
      </ol>
    </section>
  );
}

export function RuneForge(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, {
    arrowleft: 'yes',
    arrowright: 'no',
  });
  const { lab, current, phase } = s;
  const law = laws[lab.rule - 1];
  const outcome = phase === 'question' ? null : current.compatible;
  const solved = phase === 'reveal';
  return (
    <Arena
      run={run}
      theme="forge"
      status={'Level ' + (run.round + 1) + ' / ' + levelCount + ' · ' + tiers[law.tier - 1]}
      prompt={
        <div className="forge-streak">
          <span>Streak</span>
          {range(streakTarget).map((i) => (
            <i key={i} data-lit={run.streak > i} />
          ))}
          <strong>
            {run.streak} / {streakTarget}
          </strong>
        </div>
      }
    >
      <div className="forge-station" key={run.round}>
        {solved ? (
          <div className="forge-reveal" role="status">
            <Flame aria-hidden="true" />
            <span>{s.gaveUp ? 'Rule revealed · Gave up' : 'Rule revealed'}</span>
            <h2>{law.text}</h2>
            <button autoFocus onClick={() => send('continue')}>
              {run.round + 1 === levelCount ? 'See results' : 'Continue'} <ArrowRight size={20} />
            </button>
          </div>
        ) : (
          <>
            <h2 aria-live="polite">
              {outcome === null ? 'Are these runes compatible?' : outcome ? 'Compatible' : 'Incompatible'}
            </h2>
            <div
              className="forge-pair"
              key={lab.history.length - Number(phase === 'feedback')}
              data-match={outcome}
            >
              <Furnace stone={current.left} />
              <div className="forge-bond" aria-hidden="true">
                {outcome === null ? <i /> : outcome ? <Link2 /> : <Unlink2 />}
              </div>
              <Furnace stone={current.right} />
            </div>
            <div className="forge-actions">
              <button
                disabled={phase !== 'question'}
                onClick={() => send('yes')}
                aria-keyshortcuts="ArrowLeft"
              >
                <Check />
                Compatible
              </button>
              <button
                className="forge-no"
                disabled={phase !== 'question'}
                onClick={() => send('no')}
                aria-keyshortcuts="ArrowRight"
              >
                <X />
                Incompatible
              </button>
              <button
                type="button"
                className="forge-giveup"
                disabled={phase !== 'question'}
                onClick={() => send('giveup')}
              >
                <Flag size={16} />
                Give up
              </button>
            </div>
          </>
        )}
      </div>
      <History key={'log' + run.round} entries={lab.history} examples={lab.examples} />
    </Arena>
  );
}
