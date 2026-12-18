import { type CognitiveCategory } from '../types/game';

const marks = {
  games: 'M12 2 22 8 12 14 2 8Z M2 12l10 6 10-6M2 16l10 6 10-6',
  progress: 'M3 20h18M4 16v-4l4-2v6m4 0V7l4-2v11m4 0V2',
  leaderboard: 'M2 6l5 5 5-8 5 8 5-5-3 11H5ZM6 21h12M12 11l-2 2 2 2 2-2Z',
  all: 'M12 1l5 5-5 5-5-5ZM6 7l5 5-5 5-5-5Zm12 0 5 5-5 5-5-5Zm-6 6 5 5-5 5-5-5Z',
  strategy: 'M5 22V3l5-2 6 3 5-1v11l-5 1-6-3-5 2M10 1v11m6-8v11M2 22h7',
  reasoning: 'M12 1 22 7v10l-10 6-10-6V7ZM2 7l10 6 10-6M12 13v10m-5-13 10-6',
  speed: 'M14 1 3 14h8l-1 9 11-14h-8Z',
  memory: 'M2 17V8l5-5 5 5 5-5 5 5v9l-5 4-5-4-5 4Zm10 0V8M7 9v6m10-6v6',
  attention: 'M1 12Q12-3 23 12 12 27 1 12ZM12 8l4 4-4 4-4-4Z',
  flexibility: 'M2 6h5l10 12h5m-4-4 4 4-4 4M2 18h5L17 6h5m-4-4 4 4-4 4',
};
export function Emblem({name, color}: {name:CognitiveCategory|'all'|'games'|'progress'|'leaderboard';color?:string}) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke={color ?? 'currentColor'}
    strokeWidth="1.55" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    <path d={marks[name]}/>
  </svg>;
}

export function FoxMark() {
  return <svg className="fox-mark" viewBox="0 0 40 40" aria-hidden="true">
    <path fill="#ffbd88" d="M2 3L17 12H23L38 3 35 25 20 38 5 25Z"/>
    <path fill="#ed796c" d="M20 38V12H23L38 3 35 25Z"/>
    <path fill="#925275" d="M6 9L13 14 8 19ZM34 9L27 14 32 19Z"/>
    <path fill="#fff1cf" d="M5 24L13 22 20 32 27 22 35 24 20 37Z"/>
    <path fill="#23203d" d="M16 32H24L20 37ZM10 20L16 22V24L11 23ZM30 20L24 22V24L29 23Z"/>
  </svg>;
}
