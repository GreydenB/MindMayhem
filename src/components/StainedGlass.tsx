import { useId } from 'react';

// Top, midtone, light, reflected light and two hues for the stone below.
const panes = [
  ['#23376c', '#215996', '#49b6d3', '#8bf3f6', '#aecbde', '#6487af'],
  ['#542755', '#a63663', '#fa825c', '#ffdb7d', '#dbabab', '#936a86'],
  ['#14394c', '#1b7176', '#47c3aa', '#abf7cc', '#8dcac3', '#45868a'],
  ['#63203e', '#aa424f', '#ff955e', '#ffda83', '#f6bc99', '#c5765e'],
  ['#41286a', '#774ba4', '#b681de', '#f7c6ed', '#c6ace6', '#8e6aaf'],
  ['#5c2042', '#9d3359', '#ef7083', '#ffb596', '#e2a6a9', '#a55d78'],
  ['#1f173c', '#4d3380', '#8c63cc', '#deb1ff', '#bfa7e1', '#7865a5'],
] as const;

const patterns: Record<string, string> = {
  'polar-drift': 'ripple',
  'marsh-hop': 'moon',
  'sous-chef': 'bloom',
  'train-of-thought': 'sunrise',
  'low-tide': 'leaves',
  parallax: 'wheel',
  stormwatch: 'storm',
  kiln: 'flame',
  'wake-memory': 'leaves',
  'plot-line': 'bloom',
  'snap-twin': 'wheel',
  'pack-and-fold': 'bloom',
  'split-even': 'moon',
  'tricks-recall': 'wheel',
  'shadow-trail': 'wheel',
  'bellhop-tally': 'star',
  vanguard: 'ripple',
  'split-axis': 'star',
  'steam-and-pour': 'sunrise',
  'breaker-box': 'ripple',
  checkmate: 'bloom',
  'stray-dispatch': 'ripple',
  expedition: 'star',
  wildframe: 'leaves',
  windward: 'storm',
  'pond-watch': 'ripple',
  monolith: 'wheel',
  janus: 'leaves',
  constellations: 'storm',
  reasonable: 'star',
  crosswire: 'bloom',
  'pirates-journey': 'wheel',
  shapesmith: 'star',
  oddity: 'bloom',
  'roll-call': 'leaves',
};

export function StainedGlass({ game, tone, large = false }: { game: string; tone: number; large?: boolean }) {
  const id = useId();
  const url = (n: string) => 'url(#' + id + n + ')';
  const kind = patterns[game] ?? 'ripple';
  const storm = kind === 'storm';
  const flame = kind === 'flame';
  const moon = kind === 'moon';
  const [shade, base, mid, light] = storm
    ? ['#142551', '#174483', '#138dbf', '#7beedf']
    : flame
      ? ['#482555', '#9a3054', '#ff803b', '#ffdf68']
      : moon && large
        ? ['#241044', '#50109f', '#983fee', '#df93ff']
        : panes[tone];
  const line = large ? '#231b42' : '#251d41';
  const half = (path: string, fill: string) => (
    <>
      <path d={path} fill={fill} />
      <path transform="translate(180 0) scale(-1 1)" d={path} fill={fill} />
    </>
  );
  return (
    <g>
      <defs>
        <linearGradient id={id + 'field'} x2=".25" y2="1">
          <stop stopColor={shade} />
          <stop offset=".5" stopColor={base} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
        <linearGradient id={id + 'silk'} x1=".1" y1="0" x2=".8" y2="1">
          <stop stopColor={base} />
          <stop offset=".5" stopColor={mid} />
          <stop offset="1" stopColor={light} />
        </linearGradient>
        <radialGradient id={id + 'glow'} cx=".52" cy=".71" r=".79">
          <stop stopColor="#fffaca" />
          <stop offset=".55" stopColor={light} />
          <stop offset="1" stopColor={mid} />
        </radialGradient>
        <linearGradient id={id + 'sun'} x2=".8" y2="1">
          <stop stopColor="#ffb144" />
          <stop offset=".51" stopColor="#fff5b4" />
          <stop offset="1" stopColor="#ffca75" />
        </linearGradient>
        <linearGradient id={id + 'blue'} x2=".88" y2=".86">
          <stop stopColor="#28369c" />
          <stop offset=".55" stopColor="#2daccb" />
          <stop offset="1" stopColor="#b5f6d6" />
        </linearGradient>
        <pattern id={id + 'facets'} patternUnits="userSpaceOnUse" width="41" height="43">
          <path fill="#fff" opacity=".095" d="M0 0L23 11 10 32ZM0 43L10 32 41 43ZM41 0L41 43 30 25Z" />
          <path fill="#291a62" opacity=".085" d="M23 11L41 0 30 25ZM10 32L30 25 41 43Z" />
        </pattern>
      </defs>
      <rect width="180" height="238" fill={url('field')} />
      <g stroke={line} strokeWidth={large ? 1.2 : 1.65} strokeLinejoin="round" strokeOpacity=".84">
        {(kind === 'ripple' || moon || storm) && (
          <>
            <path d="M-8 120C42 32 83 93 161 5Q137 79 83 84Q17 96 6 160Z" fill={url('silk')} />
            <path d="M6 189C57 73 100 157 163 26Q169 100 94 129Q47 144 6 189Z" fill={url('silk')} />
            <path d="M18 171C67 133 89 160 170 75Q164 158 98 163Q44 160 18 193Z" fill={mid} />
            <path d="M18 167Q71 114 132 152L145 203H51Z" fill={url('glow')} />
            <path d="M5 205C43 124 144 205 177 112L172 235H9Z" fill={url('silk')} />
            <path
              d="M10 130C58 50 124 79 147 35C141 66 98 83 84 86Q35 105 10 130Z"
              fill={moon ? base : light}
            />
            {!moon && !storm && <path fill="#fff4aa" d="M96 78Q124 59 140 27L132 58 152 55Q130 60 96 78Z" />}
            {moon && <path d="M89 32A18 18 0 1 0 115 52A24 24 0 0 1 89 32Z" fill="#fff5cd" />}
            {storm && !large && (
              <path d="M103 29Q105 58 140 62Q105 68 100 98Q93 67 65 67Q98 59 103 29Z" fill="#fff7b8" />
            )}
            {storm && large && <path fill={url('sun')} d="M108 17L65 75 94 68 74 112 142 44 111 52Z" />}
          </>
        )}
        {(kind === 'bloom' || flame) && (
          <>
            {flame && <path fill={url('blue')} d="M18 133Q13 11 89 3Q177 26 159 124L90 145Z" />}
            {half('M12 48C47 65 58 53 90 139L77 186 0 169Z', url('silk'))}
            <path d="M90 36Q32 94 90 174Q148 94 90 36Z" fill={url('glow')} />
            <path d="M90 54Q54 89 90 153Q126 89 90 54Z" fill={url('sun')} />
            {half('M14 117Q66 123 90 178V229L16 174Z', url('field'))}
            {half('M19 137Q75 144 90 197L39 195Z', url('silk'))}
            <path d="M90 139Q67 174 90 207Q113 174 90 139Z" fill={url('glow')} />
            {flame && (
              <>
                <path d="M90 19L67 59Q90 65 90 83Q91 66 114 59Z" fill={url('blue')} />
                {half('M90 83Q77 57 53 57L32 122L90 157Z', url('sun'))}
                {half('M26 116Q49 116 88 146L79 176H17Z', '#765494')}
              </>
            )}
          </>
        )}
        {kind === 'leaves' && (
          <>
            <path d="M82 163Q3 133 40 30Q99 58 82 163Z" fill={url('silk')} />
            <path d="M94 132Q54 57 117 11Q138 66 94 132Z" fill={url('glow')} />
            <path d="M74 145Q91 65 184 34Q141 123 74 145Z" fill={url('silk')} />
            <path d="M98 117Q112 73 166 74Q155 112 98 117Z" fill="#fff6bc" />
            {half('M90 197Q72 96 5 79Q45 107 25 180Z', url('field'))}
            {half('M92 217Q84 148 9 137Q28 180 92 217Z', url('silk'))}
          </>
        )}
        {(kind === 'sunrise' || kind === 'wheel') && (
          <>
            <circle cx="88" cy="114" r="77" fill={url('silk')} />
            <circle cx="88" cy="114" r="59" fill={url('glow')} />
            <circle cx="88" cy="114" r="39" fill="#fff4c2" />
            {kind === 'sunrise' ? (
              <>
                <path d="M90 112L76 0 118 26Q99 49 90 112ZM90 112L12 52V25Z" fill={url('silk')} />
                <path d="M-6 127Q52 133 98 187Q93 114 177 111L151 210H19Z" fill={url('field')} />
                <path d="M0 139Q85 157 93 220Q105 158 182 149L147 221H9Z" fill={url('silk')} />
              </>
            ) : (
              Array.from({ length: 6 }, (_, i) => (
                <path
                  key={i}
                  transform={`rotate(${60 * i} 90 109)`}
                  d="M90 109Q35 61 84 2L99 0Q55 56 90 109Z"
                  fill={i % 2 ? url('silk') : base}
                />
              ))
            )}
          </>
        )}
        {kind === 'star' && (
          <>
            {half('M90 12V162L7 42Q55 99 90 12Z', url('silk'))}
            <path d="M90 30Q101 72 153 86Q102 95 90 162Q80 99 21 86Q76 73 90 30Z" fill={url('glow')} />
            {half('M6 90L90 159 22 138Z', mid)}
            {half('M90 218L87 152 177 127Z', url('silk'))}
          </>
        )}
      </g>
      {large && <rect width="180" height="238" fill={url('facets')} />}
      <path fill="#fff" opacity=".11" d="M2 130L116 12H141L0 166ZM9 178L159 13H165L21 178Z" />
    </g>
  );
}

// The cap's center is the common ground point for the original miniatures.
export function Pillar({ tone }: { tone: number }) {
  const [, , , light, pale, shadow] = panes[tone];
  return (
    <g stroke="#252342" strokeWidth="1" strokeLinejoin="round">
      <path fill={pale} d="M61 162H119V230H61Z" />
      <path fill={shadow} d="M105 162H119V214H105Z" />
      <path fill="#ffe5c5" d="M75 162H105V210H75Z" />
      <path fill={shadow} d="M81 204V187Q81 181 90 175Q99 181 99 187V204Z" />
      <path fill={pale} stroke="none" d="M84 203V188Q84 183 90 179L96 186V203Z" />
      <path fill={shadow} opacity=".55" stroke="none" d="M90 179L96 186V203H90Z" />
      <path fill={pale} d="M59 158H121V166L106 171H74L59 166Z" />
      <path fill={shadow} d="M106 171L121 166V158H112Z" />
      <path fill="#ffdfa4" d="M74 171H106V165H74Z" />
      <path fill={shadow} d="M51 150H129L120 163L106 168H74L60 163Z" />
      <path fill="#eab495" d="M68 151H112L106 168H74Z" />
      <path fill={pale} d="M42 140H138V152L112 162H68L42 152Z" />
      <path fill="#eab495" d="M42 141L68 150V162L42 152Z" />
      <path fill="#fff0c8" d="M68 152H112V162H68Z" />
      <path fill="#fff6d2" d="M42 139L68 130H112L138 139V145L112 155H68L42 145Z" />
      <path fill={pale} stroke="none" opacity=".64" d="M48 140L70 133H110L132 140V144L110 152H70L48 144Z" />
      <ellipse cx="90" cy="143" rx="31" ry="6" fill="#241944" opacity=".28" stroke="none" />
      <path fill={light} stroke="none" opacity=".22" d="M118 158L137 150V146L118 153Z" />
    </g>
  );
}
