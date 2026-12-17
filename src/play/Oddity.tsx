import type { GameProps } from '../types/game';
import { Arena, usePlay } from './Arena';
import { rules, type SearchGlyph } from './rules/Oddity';
import './Oddity.css';
import { useId, memo } from 'react';
const GlyphSvg = memo(function GlyphSvg({ g }: { g: SearchGlyph }) {
  const id = useId();
  const fill = g.hollow ? 'transparent' : 'url(#' + id + ')';
  return (
    <svg width="42" height="42" viewBox="0 0 48 48">
      <defs>
        <linearGradient id={id} x2=".62" y2="1">
          <stop offset=".23" stopColor={'color-mix(in srgb,' + g.color + ',white 32%)'} />
          <stop offset=".24" stopColor={g.color} />
          <stop offset=".68" stopColor={g.color} />
          <stop offset=".69" stopColor={'color-mix(in srgb,' + g.color + ',#161637 24%)'} />
        </linearGradient>
      </defs>
      {g.shape === 'circle' && (
        <circle cx="24" cy="24" r="16" fill={fill} stroke={g.color} strokeWidth="3.5" />
      )}
      {g.shape === 'diamond' && (
        <polygon points="24,6 42,24 24,42 6,24" fill={fill} stroke={g.color} strokeWidth="3.5" />
      )}
      {g.shape === 'hex' && (
        <polygon points="24,6 40,15 40,33 24,42 8,33 8,15" fill={fill} stroke={g.color} strokeWidth="3.5" />
      )}
      {g.shape === 'star' && (
        <polygon
          points="24,5 29,17 42,18 32,27 35,40 24,33 13,40 16,27 6,18 19,17"
          fill={fill}
          stroke={g.color}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      )}
      {g.innerDot && <circle cx="24" cy="24" r="4.5" fill={g.hollow ? g.color : '#0b1020'} />}
    </svg>
  );
});

export function Oddity(props: GameProps) {
  const { s, run, send } = usePlay(props, rules);
  const cols = s.items.length <= 9 ? 3 : s.items.length <= 16 ? 4 : 5;
  return (
    <Arena run={run} theme="oddity" status={run.correct + ' found'} prompt="Find the symbol without a twin.">
      <div className="odd-tray plinth" style={{ gridTemplateColumns: 'repeat(' + cols + ',1fr)' }}>
        {s.items.map((g, i) => (
          <button
            aria-label={'Symbol ' + (i + 1)}
            key={i}
            data-wrong={s.wrongIdx === i}
            onClick={() => send(i)}
          >
            <GlyphSvg g={g} />
          </button>
        ))}
      </div>
    </Arena>
  );
}
