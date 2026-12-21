import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../types/game';
import { localDay, names, review, respond, type Album } from './roll';
import { sound } from '../engine/sound';
import './RollCall.css';

export function Portrait({ id }: { id: number }) {
  return (
    <div className="studio">
      <div
        style={{
          backgroundImage: 'url(/portraits/studio-' + Math.floor(id / 25) + '.webp)',
          backgroundPosition: (id % 5) * 25 + '% ' + (Math.floor(id / 5) % 5) * 25 + '%',
        }}
      />
    </div>
  );
}
const storeKey = 'forethought.guest.album.v1';
function guest(tier: number, rev?: number, action?: number, ms = 0) {
  const before = JSON.parse(localStorage.getItem(storeKey) ?? 'null');
  const album = review(localDay(), 'guest', tier, before);
  const next = action !== undefined && album.rev === rev ? respond(album, action, ms) : album;
  localStorage.setItem(storeKey, JSON.stringify(next));
  return { next, changed: album !== next };
}
export function RollCall({
  initialTier: tier,
  player: username,
  untimed,
  practice,
  demo,
  onFinish,
  onExit,
}: GameProps) {
  const [s, show] = useState<Album | undefined>(() => {
      if (!demo) return;
      return demo.events.reduce(
        (album, [, input]) => respond(album, Number(input), 0),
        review(0, demo.seed, tier),
      );
    }),
    [error, fail] = useState(false),
    [pending, save] = useState(false);
  const at = useRef(0),
    mounted = useRef(false),
    busy = useRef(false);
  async function commit(action?: number) {
    if (demo || busy.current) return;
    busy.current = true;
    save(true);
    fail(false);
    try {
      const ms = untimed ? 0 : performance.now() - at.current,
        rev = s?.rev;
      let next: Album, changed: boolean;
      if (practice) {
        // Never read or advance today's album, even for guests.
        const album = s ?? review(0, crypto.getRandomValues(new Uint32Array(4)).join('-'), tier);
        next = action === undefined ? album : respond(album, action, ms);
        changed = next !== album;
      } else if (username) {
        const response = await fetch('/api/roll', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username,
            tier,
            zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            rev,
            action,
            ms,
          }),
        });
        if (!response.ok) throw Error();
        const data = await response.json();
        next = data.album;
        changed = data.changed;
      } else {
        const data = navigator.locks
          ? await navigator.locks.request(storeKey, () => guest(tier, rev, action, ms))
          : guest(tier, rev, action, ms);
        next = data.next;
        changed = data.changed;
      }
      if (!mounted.current) return;
      if (
        changed &&
        next.result &&
        s &&
        !s.result &&
        action === -1 &&
        s.index === s.questions.length - 1 &&
        s.answer !== null &&
        next.rev === s.rev + 1
      ) {
        onFinish(
          practice
            ? { ...next.result, summary: `${next.correct} of ${next.index} associations recalled.` }
            : { ...next.result, proof: { rev: next.rev, day: next.day } },
        );
        return;
      }
      if (next.answer !== null && action !== undefined && action >= 0) {
        if (next.answer === next.questions[next.index].face) sound.correct();
        else sound.wrong();
      }
      show(next);
      at.current = performance.now();
    } catch {
      fail(true);
    } finally {
      busy.current = false;
      save(false);
    }
  }
  useEffect(() => {
    if (demo) return;
    mounted.current = true;
    void commit();
    return () => {
      mounted.current = false;
    };
  }, []);
  const q = s?.questions[s.index];
  const studying = !!s?.study.length;
  const ready = s?.answer === null;
  return (
    <div className="arena roll">
      <div className="arena-scene">
        {error ? (
          <>
            <p>Couldn’t sync your place. Reconnect to resume.</p>
            <button className="action" onClick={() => commit()}>
              Reconnect
            </button>
          </>
        ) : !s ? (
          'Opening album…'
        ) : s.result ? (
          <>
            <h2>Today’s album complete</h2>
            <p>{s.result.summary}</p>
            <button className="action" onClick={onExit}>
              Close album
            </button>
          </>
        ) : (
          q && (
            <>
              <div className="arena-meter">
                {studying
                  ? 'Meet someone new · ' + s.study.length + ' left'
                  : (s.questions.length === names.length ? 'All 100 names' : 'Recall') +
                    ' · ' + (s.index + 1) + ' / ' + s.questions.length}
                <span>People met <b>{Object.keys(s.history).length}/{names.length}</b></span>
              </div>
              {studying ? (
                <>
                  <Portrait id={s.study[0]} />
                  <h2>{names[s.study[0]]}</h2>
                </>
              ) : (
                <>
                  <h2 aria-live="polite">
                    {!ready
                      ? (q.face === s.answer ? 'Correct · ' : 'Remember · ') + names[q.face]
                      : q.reverse
                        ? 'Who is ' + names[q.face] + '?'
                        : 'What’s my name?'}
                  </h2>
                  {!q.reverse && <Portrait id={q.face} />}
                  <div className={'roll-choices' + (q.reverse ? ' reverse' : '')}>
                    {q.options.map((id, i) => (
                      <button
                        key={id}
                        className="action"
                        disabled={!ready || pending}
                        data-grade={ready ? '' : id === q.face ? 'yes' : id === s.answer ? 'no' : ''}
                        onClick={() => commit(id)}
                        aria-label={q.reverse ? 'Portrait ' + (i + 1) : names[id]}
                      >
                        {q.reverse ? <Portrait id={id} /> : names[id]}
                      </button>
                    ))}
                  </div>
                </>
              )}
              {(studying || !ready) && (
                <button className="action" disabled={pending} onClick={() => commit(-1)}>
                  {studying ? 'Got it' : s.index === s.questions.length - 1 ? 'Finish' : 'Next'}
                </button>
              )}
            </>
          )
        )}
      </div>
    </div>
  );
}
