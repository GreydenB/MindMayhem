import type { ReactNode } from 'react';

type ArtifactSpec = {
  name: string;
  render: () => ReactNode;
};

const ink = '#171432';

const ITEMS: ArtifactSpec[] = [
  {
    name: 'Battle Axe',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
        {/* Wood handle + leather wrap */}
        <path d="M35 88 L56 26 L65 29 L44 91 Z" fill="#9c5a3c" />
        <path d="M37 76 L46 79 M40 66 L49 69" stroke="#f5c678" strokeWidth="3" />
        {/* Sharp silver blade */}
        <path d="M52 24 C32 10 15 16 14 38 C13 55 28 60 48 48 Z" fill="#d9edf7" />
        <path d="M18 22 C13 33 14 48 25 53" fill="none" stroke="#ffffff" strokeWidth="3" />
        <path d="M52 24 L48 48 L60 42 L64 28 Z" fill="#de4b56" />
      </g>
    ),
  },
  {
    name: 'Amphora',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
        {/* Handles */}
        <path d="M33 27 C15 24 14 48 28 53" fill="none" stroke="#e68a5c" strokeWidth="5.5" />
        <path d="M67 27 C85 24 86 48 72 53" fill="none" stroke="#e68a5c" strokeWidth="5.5" />
        {/* Vessel */}
        <path d="M34 14 H66 L61 28 C82 38 78 73 59 84 L65 92 H35 L41 84 C22 73 18 38 39 28 Z" fill="#ef7e4d" />
        <rect x="27" y="45" width="46" height="10" rx="2" fill="#ffe49c" />
        <rect x="33" y="10" width="34" height="6" rx="3" fill="#ffd27d" />
      </g>
    ),
  },
  {
    name: 'Gold Coin',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
        <circle cx="50" cy="50" r="40" fill="#f7b731" />
        <circle cx="50" cy="50" r="30" fill="#ffe169" />
        {/* Crisp star emblem */}
        <polygon points="50,24 57,41 75,41 61,52 66,70 50,59 34,70 39,52 25,41 43,41" fill="#e58e26" />
      </g>
    ),
  },
  {
    name: 'Knight Helm',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
        {/* Crimson plume */}
        <path d="M50 7 C70 6 78 18 76 32 L54 27 Z" fill="#ef476f" />
        {/* Steel dome */}
        <path d="M22 46 C22 22 78 22 78 46 L82 84 L60 88 L50 64 L40 88 L18 84 Z" fill="#9bc1d9" />
        <path d="M50 28 C68 28 78 36 78 48 L82 84 L60 88 L50 64 Z" fill="#7098b5" />
        {/* T-visor */}
        <path d="M24 46 H76 V54 H54 V74 H46 V54 H24 Z" fill="#171432" />
      </g>
    ),
  },
  {
    name: 'Royal Scroll',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
        <path d="M22 15 H78 L70 84 H14 Z" fill="#fff0c9" />
        <rect x="18" y="10" width="66" height="11" rx="5.5" fill="#d99a5b" />
        <rect x="10" y="79" width="64" height="11" rx="5.5" fill="#d99a5b" />
        <path d="M31 35 H63 M29 47 H57 M27 59 H47" stroke="#7d5c48" strokeWidth="3.2" strokeLinecap="round" />
        {/* Red wax seal */}
        <circle cx="56" cy="65" r="10" fill="#e63946" />
      </g>
    ),
  },
  {
    name: 'Compass',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
        <circle cx="50" cy="14" r="6" fill="none" stroke="#ffd166" strokeWidth="4" />
        <circle cx="50" cy="54" r="36" fill="#2b59c3" />
        <circle cx="50" cy="54" r="27" fill="#eef6ff" />
        {/* Red/White needle */}
        <polygon points="50,30 58,54 42,54" fill="#ef476f" />
        <polygon points="50,78 58,54 42,54" fill="#5c7cfa" />
        <circle cx="50" cy="54" r="4" fill="#ffd166" />
      </g>
    ),
  },
  {
    name: 'Hourglass',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
        <rect x="20" y="9" width="60" height="9" rx="3" fill="#c97b49" />
        <rect x="20" y="82" width="60" height="9" rx="3" fill="#c97b49" />
        <path d="M28 18 H72 C72 38 56 46 56 50 C56 54 72 62 72 82 H28 C28 62 44 54 44 50 C44 46 28 38 28 18 Z" fill="#a8e6ff" />
        {/* Glowing golden sand */}
        <path d="M35 30 H65 C62 39 54 45 50 47 C46 45 38 39 35 30 Z" fill="#ffbe0b" />
        <path d="M32 82 C34 71 45 65 50 64 C55 65 66 71 68 82 Z" fill="#ffbe0b" />
      </g>
    ),
  },
  {
    name: 'Camera',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
        <rect x="64" y="18" width="16" height="9" rx="2" fill="#ffe169" />
        <path d="M8 29 H30 L37 16 H63 L70 29 H92 V82 H8 Z" fill="#2ec4b6" />
        <rect x="8" y="42" width="84" height="32" fill="#1a9c90" />
        <circle cx="50" cy="56" r="21" fill="#e0fbfc" />
        <circle cx="50" cy="56" r="14" fill="#1d2b53" />
        <circle cx="44" cy="50" r="4" fill="#ffffff" stroke="none" />
      </g>
    ),
  },
  {
    name: 'Sun Dial',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
        {/* Bright rays */}
        <polygon points="50,6 57,22 43,22" fill="#ff9f1c" />
        <ellipse cx="50" cy="64" rx="42" ry="22" fill="#ffbf69" />
        <ellipse cx="50" cy="61" rx="34" ry="15" fill="#fff3b0" />
        <polygon points="50,23 50,61 23,55" fill="#e71d36" />
      </g>
    ),
  },
  {
    name: 'Pocket Watch',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
        <path d="M44 7 H56 V17 H44 Z" fill="#ffbe0b" />
        <circle cx="50" cy="55" r="36" fill="#06d6a0" />
        <circle cx="50" cy="55" r="27" fill="#ffffff" />
        <path d="M50 55 V36 M50 55 L65 62" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        <circle cx="50" cy="55" r="3.5" fill="#ef476f" />
      </g>
    ),
  },
  {
    name: 'Lantern',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
        <path d="M32 10 H68 L79 28 H21 Z" fill="#4f5d75" />
        <path d="M27 28 H73 V74 H27 Z" fill="#ffd166" />
        {/* Warm flame */}
        <path d="M50 37 C59 48 60 62 50 67 C40 62 41 48 50 37 Z" fill="#f77f00" />
        <path d="M39 28 V74 M61 28 V74" stroke={ink} strokeWidth="3" />
        <path d="M22 74 H78 L84 88 H16 Z" fill="#4f5d75" />
      </g>
    ),
  },
  {
    name: 'Radio',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
        <path d="M18 33 L78 8" stroke="#dbe7ff" strokeWidth="4.2" strokeLinecap="round" />
        <circle cx="79" cy="8" r="4" fill="#ff595e" />
        <rect x="8" y="33" width="84" height="54" rx="10" fill="#9b5de5" />
        <circle cx="33" cy="60" r="16" fill="#2b2149" />
        <circle cx="33" cy="60" r="7" fill="#70629e" />
        <rect x="57" y="43" width="26" height="12" rx="3" fill="#80ffdb" />
        <circle cx="63" cy="70" r="5" fill="#fee440" />
        <circle cx="78" cy="70" r="5" fill="#fee440" />
      </g>
    ),
  },
  {
    name: 'Ink & Quill',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
        {/* Feather quill */}
        <path d="M47 64 C56 38 69 15 88 8 C84 29 73 46 54 62 Z" fill="#fff7d6" />
        <path d="M45 68 L85 11" stroke="#f7b731" strokeWidth="3" strokeLinecap="round" />
        {/* Ink bottle */}
        <path d="M31 39 H59 V50 L74 62 V89 H16 V62 L31 50 Z" fill="#3a86ff" />
        <rect x="26" y="64" width="38" height="14" rx="3" fill="#bde0fe" />
      </g>
    ),
  },
  {
    name: 'Sextant',
    render: () => (
      <g stroke={ink} strokeWidth="2.6" strokeLinejoin="round">
        <path d="M46 12 H54 L88 71 C65 92 35 92 12 71 Z" fill="#ffd166" />
        <path d="M50 28 L27 65 C42 78 58 78 73 65 Z" fill="#171432" />
        <rect x="18" y="31" width="66" height="11" rx="4" fill="#4cc9f0" />
        <circle cx="50" cy="15" r="7" fill="#ef476f" />
      </g>
    ),
  },
];

export function artifactName(id: number): string {
  return ITEMS[id]?.name ?? 'Artifact';
}

export function Artifact({ id }: { id: number }) {
  const item = ITEMS[id] ?? ITEMS[0];
  return (
    <svg role="img" aria-label={item.name} viewBox="0 0 100 100">
      {item.render()}
    </svg>
  );
}
