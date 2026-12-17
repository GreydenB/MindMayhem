import { memo, type ReactNode } from 'react';

// The indices are part of the seeded tray format. Each model has its own
// silhouette and cut planes so it also reads in the smallest four-row tray.
function Heart() {
  return (
    <>
      <path d="M17 47L13 18 26 14 35 43Z" fill="#579ec8" />
      <path d="M13 18L22 20 26 46 17 47Z" fill="#9ce9ef" />
      <path d="M30 34V19L40 10V3H50V10H56L60 3 68 7 64 15 74 29 66 42 54 30 48 33Z" fill="#d54d68" />
      <path d="M30 34V19L40 10H56L64 15 45 17 38 33Z" fill="#ff9f71" />
      <path d="M26 31L47 28 58 37 77 29 89 46 86 69 71 95 48 87 22 68 10 47Z" fill="#f45a53" />
      <path d="M10 47L26 31 47 28 35 46Z" fill="#ffbe8b" />
      <path d="M10 47L35 46 54 60 22 68Z" fill="#ff8367" />
      <path d="M47 28L58 37 77 29 54 60 35 46Z" fill="#ff9764" />
      <path d="M54 60L77 29 89 46 86 69 71 95Z" fill="#cc385b" />
      <path d="M54 60L86 69 71 95Z" fill="#9d3262" />
      <path d="M22 68L54 60 71 95 48 87Z" fill="#df425a" />
      <path d="M36 35L49 22 62 24 81 13 86 23 61 38 47 45Z" fill="#5db7d6" />
      <path d="M36 35L49 22 62 24 81 13 83 17 62 30 50 29Z" fill="#b4fbef" />
      <path d="M22 41L45 51 56 67 63 82M45 51L67 41 78 45" stroke="#ffdda3" strokeWidth="3" fill="none" />
    </>
  );
}
function Lungs() {
  return (
    <>
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(100) scale(-1 1)' : undefined}>
          <path fill="#f07981" d="M44 29L32 20 20 25 7 50 4 80 14 89 35 81 43 68Z" />
          <path fill={i ? '#ff9c86' : '#ffd5a5'} d="M32 20L20 25 7 50 28 40Z" />
          <path fill={i ? '#d65870' : '#ffac84'} d="M7 50L28 40 20 70 4 80Z" />
          <path fill="#cf4869" d="M20 70L43 48 43 68 35 81 14 89Z" />
          <path fill="#983e63" d="M35 81L14 89 4 80 20 70Z" />
          <path d="M49 36L27 50 17 69M28 50L34 65M25 56L15 54" fill="none" stroke="#ffe6ba" strokeWidth="4" />
        </g>
      ))}
      <path d="M44 7H56V30L70 43 66 50 50 39 34 50 30 43 44 30Z" fill="#fff4d2" />
      <path d="M50 7H56V30L70 43 66 50 50 36Z" fill="#9acbd5" />
      <path d="M44 14H56M44 23H56" stroke="#42899e" strokeWidth="3" />
    </>
  );
}
function Eye() {
  return (
    <>
      <path fill="#ffeaab" d="M1 50L20 28 42 18H60L82 30 99 50 76 76 50 84 24 76Z" />
      <path fill="#fffbe3" d="M3 50L27 34 50 26 78 37 97 50 73 68 50 75 28 68Z" />
      <path fill="#a2cdd7" d="M3 50L37 63 50 70 94 52 73 68 50 75 28 68Z" />
      <path fill="#50dfc8" d="M25 49L32 32 50 24 68 32 75 50 66 68 50 75 32 66Z" />
      <path fill="#23779e" d="M50 24L68 32 75 50 66 68 50 75 32 66 52 52Z" />
      <path fill="#172947" d="M35 50L39 39 50 34 61 39 65 50 61 61 50 66 39 61Z" />
      <path fill="#fff" d="M34 39L42 31 49 39 42 47Z" />
      <path fill="#554772" d="M1 50L20 28 42 18H60L82 30 99 50 76 36 53 26 29 31Z" />
    </>
  );
}
function Foot() {
  return (
    <>
      <path fill="#ffad79" d="M15 8L50 9 48 39 64 55 90 66 96 76 91 87 58 91 35 84 15 87 6 77 9 59 16 48Z" />
      <path fill="#ffe9b4" d="M15 8L32 9 30 41 16 48Z" />
      <path fill="#ee8065" d="M31 9H50L48 39 30 60Z" />
      <path fill="#ffcb8d" d="M48 39L64 55 90 66 68 71 30 60Z" />
      <path fill="#d56763" d="M35 84L14 87 6 77 11 66 27 74 54 73 68 87 92 78 91 87 58 91Z" />
      <path fill="#fff1bf" d="M22 48L29 56 22 66 13 59Z" />
      <path d="M70 56L80 54 91 59 94 66 90 70 80 66ZM68 71L81 67 95 74 90 81 72 80Z" fill="#ffdc97" />
    </>
  );
}
function Skull() {
  return (
    <>
      <path
        fill="#ffe1b1"
        d="M13 51L11 29 25 12 49 5 74 11 89 29 87 56 78 67 70 69 66 90 51 96 32 90 29 69 17 64Z"
      />
      <path fill="#fffce6" d="M11 29L25 12 49 5 74 11 82 28 51 41 23 37Z" />
      <path fill="#f8ce91" d="M11 29L25 12 50 5 36 25 23 37Z" />
      <path fill="#c7acc3" d="M74 11L89 29 87 56 78 67 70 69 66 90 51 96 57 70 72 38Z" />
      <path fill="#fff7d9" d="M20 60L35 51 51 41 72 54 78 64 62 68 59 85 36 85 30 68Z" />
      <path
        fill="#3e365d"
        d="M21 43L31 36 44 42 42 54 33 61 24 56ZM56 42L68 36 79 43 76 56 64 61 56 54ZM43 68L50 56 57 68Z"
      />
      <path fill="#85708f" d="M21 43L31 36 44 42 30 42 23 52ZM56 42L68 36 79 43 66 42 57 51Z" />
      <path d="M32 78H67M42 74V87M55 74V87" stroke="#a2777c" strokeWidth="3" />
    </>
  );
}
function Ear() {
  return (
    <>
      <path fill="#ffbb8d" d="M17 47L13 26 29 9 55 4 77 14 87 35 79 57 63 73 60 87 44 96 29 89 23 74Z" />
      <path fill="#ffe7af" d="M17 47L13 26 29 9 55 4 77 14 42 16 25 33Z" />
      <path fill="#d66c6a" d="M77 14L87 35 79 57 63 73 60 87 44 96 56 72 74 41Z" />
      <path
        fill="#a94960"
        d="M23 33L39 18 58 17 73 30 69 49 54 61 50 75 38 78 32 67 40 54 55 47 54 35 37 30Z"
      />
      <path fill="#f88d69" d="M23 33L39 18 58 17 73 30 56 24 39 25Z" />
      <path fill="#ffdd95" d="M29 40L45 36 51 44 36 54Z" />
      <path fill="#ff9168" d="M32 67L40 54 55 47 38 78Z" />
    </>
  );
}
function Hand() {
  return (
    <>
      {[
        [23, 16],
        [40, 5],
        [57, 10],
        [74, 21],
      ].map(([x, y]) => (
        <g key={x} transform={'translate(' + x + ' ' + y + ')'}>
          <path d={`M0 ${54 - y}V5L5 0H10L14 5V${54 - y}Z`} fill="#ffbd80" />
          <path d={`M0 ${47 - y}V5L5 0H10L5 8Z`} fill="#ffecb3" />
          <path d={`M14 5V${54 - y}H9Z`} fill="#e87a60" />
        </g>
      ))}
      <path fill="#ffa770" d="M22 49L44 44 75 46 88 42 84 68 72 84 69 97H34L31 84 5 56 4 44 14 43 24 55Z" />
      <path fill="#ffe1a3" d="M4 44L14 43 36 69 27 71ZM24 55L44 44 75 46 53 55Z" />
      <path fill="#f78360" d="M36 69L53 55 78 55 60 63 47 82Z" />
      <path fill="#d96760" d="M88 42L84 68 72 84 69 97H34L52 87 70 75Z" />
    </>
  );
}

function Nose() {
  return (
    <>
      <path fill="#ffaf7d" d="M39 7H61L69 50 86 60 93 76 83 87 66 84 51 94 34 84 16 87 7 76 14 60 31 50Z" />
      <path fill="#ffefbd" d="M39 7H49L46 55 31 69 24 62 31 50Z" />
      <path fill="#d76b61" d="M61 7L69 50 81 62 65 70 50 54Z" />
      <path fill="#ffcf8b" d="M7 76L14 60 24 56 31 69 15 68ZM50 54L65 70 50 80 31 69Z" />
      <path fill="#c06364" d="M7 76L31 69 50 80 65 70 93 76 83 87 66 84 51 94 34 84 16 87Z" />
      <path fill="#653457" d="M16 80L23 74 37 82 21 84ZM64 82L78 74 85 80 79 84Z" />
    </>
  );
}
function Arm() {
  return (
    <>
      <path
        d="M10 39L20 21 47 9 60 15 62 28 52 35 35 32 32 56 49 47 70 48 82 58 96 51 96 83 78 84 60 93 23 85 9 73Z"
        fill="#ffad71"
      />
      <path d="M10 39L20 21 47 9 39 21 24 24 19 43 9 73Z" fill="#ffe6a5" />
      <path d="M24 24L47 9 60 15 62 28 52 35 35 32 25 32Z" fill="#f37c60" />
      <path d="M51 20L60 15 62 28 52 35 49 28Z" fill="#bb535b" />
      <path d="M25 32L35 32 32 56 22 67Z" fill="#d5575c" />
      <path d="M32 56L49 47 70 48 50 57 40 69 22 67Z" fill="#ffd496" />
      <path d="M9 73L42 78 73 69 82 58 96 51 96 83 78 84 60 93 23 85Z" fill="#de6059" />
      <path d="M42 78L73 69 60 93Z" fill="#b84d58" />
    </>
  );
}
function Kidney() {
  return (
    <>
      <path fill="none" stroke="#ffdf95" strokeWidth="8" d="M43 42L72 51 83 67 86 95" />
      <path fill="none" stroke="#67cbdb" strokeWidth="7" d="M40 58L64 47 90 39" />
      <path
        fill="#ed5165"
        d="M74 15L54 6 28 12 11 33 8 58 18 81 38 93 60 90 72 79 68 66 52 56 53 43 73 39 80 29Z"
      />
      <path fill="#ffae81" d="M74 15L54 6 28 12 11 33 38 24Z" />
      <path fill="#ff776c" d="M11 33L38 24 30 71 8 58Z" />
      <path fill="#b93965" d="M74 15L80 29 73 39 53 43 52 56 68 66 40 57 43 36Z" />
      <path fill="#913560" d="M8 58L30 71 49 81 68 66 72 79 60 90 38 93 18 81Z" />
    </>
  );
}
function Liver() {
  return (
    <>
      <path fill="#d35367" d="M5 48L16 26 38 16 64 21 85 22 96 35 91 49 69 56 55 66 34 71 17 86 6 79Z" />
      <path fill="#ffad83" d="M5 48L16 26 38 16 64 21 40 31 19 39Z" />
      <path fill="#f17c6d" d="M5 48L40 31 64 21 49 52 6 79Z" />
      <path fill="#a63d64" d="M6 79L49 52 64 21 55 66 34 71 17 86Z" />
      <path fill="#ff9c78" d="M64 21L85 22 96 35 66 32Z" />
      <path fill="#8c3460" d="M55 66L66 32 69 56ZM69 56L96 35 91 49Z" />
      <path fill="#55c9ae" d="M39 70L50 66 46 79 39 80Z" />
    </>
  );
}
function Stomach() {
  return (
    <>
      <path
        d="M28 6H44V28L53 31 62 20 78 18 93 32 95 52 86 71 65 82 45 79 34 74 23 80 19 95 5 88 10 69 24 59 35 57 38 45 28 33Z"
        fill="#ff927d"
      />
      <path fill="#ffd4a0" d="M28 6H36L35 30 49 44 38 45 28 33ZM53 31L62 20 78 18 93 32 73 28 54 53 41 54Z" />
      <path fill="#f66767" d="M35 57L54 53 73 28 75 51 56 66 24 59ZM19 95L11 91 15 74 34 67 34 74 23 80Z" />
      <path fill="#bb4063" d="M34 74L56 66 75 51 93 32 95 52 86 71 65 82 45 79Z" />
      <path fill="#d75268" d="M75 51L93 32 95 52 59 69Z" />
    </>
  );
}

const parts: [string, ReactNode][] = [
  ['Heart', <Heart />],
  ['Lungs', <Lungs />],
  ['Eye', <Eye />],
  ['Foot', <Foot />],
  ['Skull', <Skull />],
  ['Ear', <Ear />],
  ['Hand', <Hand />],
  ['Nose', <Nose />],
  ['Arm', <Arm />],
  ['Kidney', <Kidney />],
  ['Liver', <Liver />],
  ['Stomach', <Stomach />],
];
export const Specimen = memo(function Specimen({ id = 0 }: { id?: number }) {
  const [label, model] = parts[id];
  return (
    <svg aria-label={label} role="img" viewBox="0 0 100 100" stroke="none">
      {model}
    </svg>
  );
});
