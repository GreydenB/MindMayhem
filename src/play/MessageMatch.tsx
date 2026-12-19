import { memo } from 'react';
import { MailCheck, Timer, Zap } from 'lucide-react';
import type { GameProps } from '../types/game';
import { miniatures } from '../components/Miniatures';
import { Arena, usePlay } from './Arena';
import { PostalValley } from './art/PostalValley';
import { range } from './engine';
import { rules, speedBonus } from './rules/MessageMatch';
import './MessageMatch.css';

const seals = [
  { name: 'diamond', color: '#cd344e', light: '#ff8b6b', shape: 'M0 -12 10 0 0 12 -10 0Z' },
  { name: 'triangle', color: '#285fc5', light: '#6dcaff', shape: 'M0 -11 11 9H-11Z' },
  { name: 'circle', color: '#007963', light: '#49dcb9', shape: 'M0 -10a10 10 0 1 0 .01 0' },
  { name: 'cross', color: '#8238ae', light: '#da8aff', shape: 'M-4 -11H4V-4H11V4H4V11H-4V4H-11V-4H-4Z' },
];
const x = (i: number) => 15 + (i % 3) * 35;
const y = (i: number) => 15 + Math.floor(i / 3) * 35;
type Route = ReturnType<typeof rules.init>;

function Seal({ id }: { id: number }) {
  const ink = seals[id];
  return (
    <g>
      <circle r="18" cy="1.8" fill="#573448" />
      <circle r="18" fill={ink.color} stroke="#ffdd8f" strokeWidth="2.2" />
      <path fill={ink.light} d="M-16 0A16 16 0 0 1 15 -6L0 -10Z" />
      <path fill="#fffbe8" d={ink.shape} />
    </g>
  );
}

function Post({ id, tower }: { id: number; tower: boolean }) {
  const ink = seals[id];
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      {tower ? (
        <>
          <path fill="#845062" d="M-37 32V12H37V32L21 39H-21Z" />
          <path fill="#e19364" d="M-30 -14H30V28L19 33H-19L-30 28Z" />
          <path fill="#fff0c7" d="M-19 -14H19V33H-19Z" />
          <path fill="#b36f57" d="M19 -14H30V28L19 33Z" />
          <path stroke="#6b4151" strokeWidth="4" d="M-25 6V18M25 6V18" />
          <path stroke="#ffe1a0" strokeWidth="3" d="M-4 -34V-68" />
          <path fill={ink.color} d="M-3 -68 26 -61 -3 -54Z" />
          <path fill="#603955" d="M-38 -10V-16L-4 -49 38 -16V-10Z" />
          <path fill={ink.color} d="M-38 -16 -4 -50 38 -16Z" />
          <path fill={ink.light} d="M-38 -16 -4 -50 -14 -16Z" />
          <path fill="#21183c55" d="M-4 -50 38 -16 19 -16Z" />
          <path stroke="#ffe493" strokeWidth="4" d="M-38 -14H38" />
          <g transform="translate(0 9) scale(1.03)"><Seal id={id} /></g>
        </>
      ) : (
        <>
          <path fill="#99504b" d="M-42 -26H42V32H-42Z" />
          <path fill="#ffd699" d="M-42 -29H42V27H-42Z" />
          <path fill="#fff1c5" d="M-42 27 0 -5 42 27Z" />
          <path fill="#cb8052" d="M-42 -26 0 9 42 -26Z" />
          <path fill="#fff9df" d="M-42 -29 0 3 42 -29Z" />
          <g transform="translate(0 3)"><Seal id={id} /></g>
        </>
      )}
    </svg>
  );
}

function Roads({ node, edges, energy }: Pick<Route, 'node' | 'edges'> & { energy: number }) {
  return (
    <svg className="post-roads" viewBox="0 0 500 500" aria-hidden="true">
      {edges.map(([a, b, cost]) => {
        const lit = (a === node || b === node) && energy >= cost;
        const d = `M${5 * x(a)} ${5 * y(a)}L${5 * x(b)} ${5 * y(b)}`;
        return (
          <g key={a + '-' + b}>
            <path d={d} stroke="#4b604f99" strokeWidth="18" />
            <path d={d} stroke={lit ? '#ffdf77' : '#e0c490'} strokeWidth="13" />
            <path d={d} stroke={lit ? '#ffffca' : '#ffebc4'} strokeWidth="6" strokeDasharray="9 4" />
            <g transform={`translate(${2.5 * (x(a) + x(b))} ${2.5 * (y(a) + y(b))})`}>
              <circle r="17" fill={lit ? '#fff0a7' : '#173a46'} stroke={lit ? '#994d31' : '#ffe6ac'} strokeWidth="2" />
              <text y="8" textAnchor="middle" fontSize="23" fontWeight="700" fill={lit ? '#773521' : '#fff8dd'}>{cost}</text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

const RouteBoard = memo(function RouteBoard({
  node, posts, edges, priority, mail, solved, budget, spent, send,
}: Route & { send: (i: number) => void }) {
  const energy = solved ? 0 : budget - spent;
  const here = posts.indexOf(node);
  const occupied = here >= 0 && mail[here >> 1] < (here % 2 ? 2 : 1);
  return (
    <div className="post-map">
      <PostalValley east={edges.length < 14 ? undefined : edges.some(([a, b]) => a === 4 && b === 8)} />
      <Roads node={node} edges={edges} energy={energy} />
      {range(9).map((i) => {
        const index = posts.indexOf(i);
        const id = index >> 1;
        const tower = index % 2 === 1;
        const filled = index >= 0 && mail[id] < (tower ? 2 : 1);
        const road = edges.find(([a, b]) => (a === i && b === node) || (b === i && a === node));
        const star = filled && priority === id;
        return (
          <button
            key={i}
            style={{ left: x(i) + '%', top: y(i) + '%' }}
            disabled={!road || road[2] > energy}
            className={filled ? (tower ? 'castle' : 'letter') : 'waypoint'}
            data-here={node === i}
            data-ready={tower && mail[id] === 1}
            onClick={() => send(i)}
            aria-label={`Post ${i + 1} ${star ? 'priority ' : ''}${filled ? seals[id].name + (tower ? ' tower' : ' letter') : 'waypoint'}${road ? ' costs ' + road[2] : ''}`}
          >
            {filled && <Post id={id} tower={tower} />}
            {star && <b>★</b>}
          </button>
        );
      })}
      <div className="rider" data-share={occupied} style={{ left: x(node) + '%', top: y(node) + '%' }}>
        <svg viewBox="-55 -98 110 106" aria-hidden="true">{miniatures['stray-dispatch']}</svg>
      </div>
    </div>
  );
  // Every ride replaces the mail array, even when only the rider changes posts.
}, (prev, next) => prev.mail === next.mail);

export function MessageMatch(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  const carried = range(s.mail.length).filter((i) => s.mail[i] === 1);
  const delivered = s.mail.filter((status) => status === 2).length;
  const speed = s.solved && delivered < s.mail.length ? 0 : speedBonus(s.solved ? run.flashAt - run.since : run.elapsed);
  return (
    <Arena
      run={run}
      theme="mail-route"
      status={
        <span className="mail-stats">
          <span>Map {run.round + 1}/4</span>
          <span><Zap size={15} fill="currentColor" /> {s.budget - s.spent} energy</span>
          {!run.untimed && <span><Timer size={15} /> +{speed} speed</span>}
        </span>
      }
      prompt={
        <div className="dispatch">
          <span>Satchel {carried.length}/{s.capacity}</span>
          <div className="mail-slots">
            {range(s.capacity).map((slot) => (
              <svg key={slot} viewBox="-22 -22 44 44" role="img" aria-label={slot < carried.length ? seals[carried[slot]].name : 'Empty slot'}>
                {slot < carried.length && <Seal id={carried[slot]} />}
              </svg>
            ))}
          </div>
          <span><MailCheck size={18} /> {delivered}/{s.mail.length} delivered</span>
        </div>
      }
    >
      <RouteBoard {...s} send={send} />
      <div className="mail-tip">
        {carried.length === s.capacity
          ? 'Satchel full · Deliver before collecting more'
          : s.priority >= 0 && s.mail[s.priority] !== 2
            ? '★ Deliver the starred letter early for extra points'
            : 'Tap a glowing post · Roads cost the energy shown'}
      </div>
    </Arena>
  );
}
