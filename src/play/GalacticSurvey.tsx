import type { GameProps } from '../types/game';
import { Arena, usePlay, pair } from './Arena';
import { rules } from './rules/GalacticSurvey';
import './GalacticSurvey.css';
export function Orb({ tint = 0 }: { tint?: number }) {
  return (
    <g>
      <circle r="10" fill={['#ffad71', '#71e7d5', '#cf9cfd', '#f588ab', '#90bfff', '#f6dc79'][tint]} />
      <path d="M-10 0Q1 8 9 -4L10 0Q0 10 -10 2Z" fill="#fff7" />
      <path d="M6 -8A10 10 0 1 1 -9 4Q7 5 6 -8" fill="#33286b55" />
      <ellipse cx="-3" cy="-5" rx="3" ry="1.5" fill="#fff9" />
    </g>
  );
}
export function Scout() {
  return (
    <svg viewBox="0 0 100 68">
      <path fill="#93fff3" d="M36 43L50 67 64 43M26 39L31 58 39 41M62 41L70 57 75 39" />
      <path fill="#41bed1" d="M24 34A26 26 0 1 1 76 34Z" />
      <path fill="#27537d" d="M61 13L74 32H47Z" />
      <ellipse cx="43" cy="21" rx="7" ry="5" fill="white" />
      <path fill="#ffce85" d="M2 35L18 26H81L99 35 82 44H17Z" />
      <path fill="#bf7184" d="M2 35H99L76 50H25Z" />
      {[26, 50, 74].map((x) => (
        <circle key={x} cx={x} cy="36" r="4" fill="#fffbc2" />
      ))}
    </svg>
  );
}
export function GalacticSurvey(props: GameProps) {
  const { s, run, send } = usePlay(props, rules, pair);
  return (
    <Arena
      run={run}
      theme="survey"
      accent="#ffcd80"
      prompt={s.phase === 'scan' ? 'Scan both systems' : 'Which had more planets?'}
    >
      <div className="solar">
        {s.fields.map((field, i) => (
          <button
            key={i}
            aria-label={i ? 'Right' : 'Left'}
            disabled={s.phase !== 'choose'}
            onClick={() => send(i)}
          >
            <svg viewBox="0 0 100 124">
              {s.phase === 'scan' ? (
                field.map(({ x, y, size, tint }, k) => (
                  <g key={k} transform={`translate(${x} ${y}) scale(${size / 10})`}>
                    <Orb tint={tint} />
                  </g>
                ))
              ) : (
                <text x="50" y="70" textAnchor="middle" fontSize="24" fill="#fff">
                  {i ? '→' : '←'}
                </text>
              )}
            </svg>
          </button>
        ))}
        <div className="scout" data-jump={s.phase === 'jump' && run.good ? s.target : undefined}>
          <Scout />
        </div>
      </div>
    </Arena>
  );
}
