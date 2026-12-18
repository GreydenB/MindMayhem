import { memo } from 'react';
// KingdomSky used to load these styles for the interactive board.
import '../games/speed/kingdom.css';

// Match each render's zenith so the sky can extend above the lake in portrait.
const sky = {
  menu: '#111842',
  jade: '#264067',
  fjord: '#1c3062',
  lagoon: '#25549e',
  coral: '#542b64',
  dawn: '#343874',
  honey: '#673b72',
  orchard: '#224973',
  mint: '#163d77',
  dune: '#5c326b',
  dusk: '#222357',
  twilight: '#1d1953',
  night: '#0b113e',
  frost: '#1c3474',
  polar: '#1b3166',
};

type Lake = keyof typeof sky;
const worlds: Record<string, Lake> = {
  'wake-memory': 'jade',
  vanguard: 'fjord',
  'train-of-thought': 'dawn',
  'pond-watch': 'lagoon',
  'marsh-hop': 'twilight',
  'pirates-journey': 'dusk',
  'low-tide': 'mint',
  'polar-drift': 'orchard',
  'plot-line': 'coral',
  'split-even': 'night',
  'stray-dispatch': 'orchard',
  'sous-chef': 'honey',
  'steam-and-pour': 'night',
  'bellhop-tally': 'night',
  'roll-call': 'dawn',
  'shadow-trail': 'dusk',
  'snap-twin': 'frost',
  'tricks-recall': 'dusk',
  'split-axis': 'mint',
  'breaker-box': 'lagoon',
  shapesmith: 'coral',
  reasonable: 'dune',
  checkmate: 'dusk',
  expedition: 'orchard',
  parallax: 'dawn',
  kiln: 'twilight',
  stormwatch: 'fjord',
  wildframe: 'jade',
  monolith: 'polar',
  oddity: 'polar',
  janus: 'honey',
  crosswire: 'twilight',
  windward: 'night',
  constellations: 'mint',
  'pack-and-fold': 'twilight',
};

// These are stills of the 3D scenes in tools/lakes, with the same framing at both sizes.
export const Panorama = memo(function Panorama({
  game,
  banner = false,
}: {
  game?: string;
  banner?: boolean;
}) {
  const lake = game ? (worlds[game] ?? 'dusk') : 'menu';
  const url = '/art/lakes/' + lake;
  return (
    <img
      className="panorama"
      alt=""
      draggable={false}
      width={2400}
      height={1800}
      src={url + '.webp'}
      srcSet={url + '-small.webp 960w, ' + url + '.webp 2400w'}
      sizes={banner ? '(max-width: 580px) 100vw, (max-width: 1440px) 56vw, 795px' : '100vw'}
    />
  );
});

export const Landscape = memo(function Landscape({ game }: { game: string }) {
  return (
    <div className="landscape" style={{ backgroundColor: sky[worlds[game] ?? 'dusk'] }} aria-hidden="true">
      <Panorama game={game} />
    </div>
  );
});
