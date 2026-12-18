import { brass, carve, lilac, midnight, porcelain } from '../play/art/carve';

// The same orthographic meshes as the playable miniatures, drawn only in
// the library and featured scenes. Local (0, 0, 0) is the pedestal center.
type Paint = typeof brass;
type Mesh = ReturnType<typeof carve>;
type Point = [number, number, number];
const coral: Paint = ['#ffd98d', '#ff9759', '#fa574c', '#bb354c', '#722650'];
const lagoon: Paint = ['#e9fff9', '#89f7ed', '#3dcbd1', '#327eae', '#323a81'];
const leaf: Paint = ['#eeffb5', '#96ea92', '#37c795', '#1a807d', '#24496d'];
const peach: Paint = ['#fff0bc', '#ffbd8a', '#ec875a', '#b34e49', '#6f3146'];
const wood: Paint = ['#ffda86', '#df8750', '#ad5042', '#743442', '#412446'];
const honey: Paint = ['#fff6db', '#ffe5a5', '#ffc25c', '#ff914e', '#b84a58'];

function block(
  m: Mesh,
  paint: Paint,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  bevel = 0,
) {
  const layer = (level: number, inset = 0): [number, number, number, number, number] => [
    level,
    (w / 2 - inset) * Math.SQRT2,
    (d / 2 - inset) * Math.SQRT2,
    x,
    z,
  ];
  return m.sweep(
    bevel
      ? [layer(y - h, bevel), layer(y - h + bevel), layer(y - bevel), layer(y, bevel)]
      : [layer(y - h), layer(y)],
    paint,
    4,
  );
}
// A circular face pointing along the local z axis.
function disc(m: Mesh, paint: Paint, [x, y, z]: Point, r: number, depth: number, sides = 10) {
  return m.sweep(
    [
      [z, r, r, x, -y],
      [z + depth, r, r, x, -y],
    ],
    paint,
    sides,
    'z',
  );
}
function Token({ symbol, paint }: { symbol: 'A' | 'Z' | '3'; paint: Paint }) {
  const m = carve(0.31, 0.28);
  const glyph = {
    A: [
      [-9, -15],
      [0, -39],
      [9, -15],
    ],
    Z: [
      [-9, -38],
      [9, -38],
      [-9, -15],
      [9, -15],
    ],
    '3': [
      [-8, -38],
      [6, -38],
      [9, -34],
      [9, -30],
      [4, -26],
      [9, -22],
      [9, -17],
      [5, -14],
      [-8, -14],
    ],
  }[symbol];
  return (
    <>
      {block(m, midnight, 0, -4, 0, 43, 55, 16, 4)}
      {block(m, paint, 0, -5, 3, 40, 52, 16, 3)}
      {block(m, brass, 0, -1, 0, 45, 8, 19, 2)}
      {m.gem([0, -54, 8], 6, 7, brass, 4)}
      {m.line('#242346', 5, ...glyph.map(([x, y]): Point => [x, y, 12]))}
      {symbol === 'A' && m.line('#242346', 4, [-6, -23, 12], [6, -23, 12])}
      {symbol === '3' && m.line('#242346', 4, [-3, -26, 12], [4, -26, 12])}
    </>
  );
}
function Scout() {
  const { sweep, gem } = carve(0.27, 0.32);
  return (
    <g transform="rotate(-10 0 -39)">
      {[-19, 0, 19].map((x) => (
        <g key={x}>
          {sweep(
            [
              [-28, 7, 7, x],
              [x ? -9 : -3, 1, 1, x],
            ],
            lagoon,
            6,
          )}
        </g>
      ))}
      {sweep(
        [
          [-43, 41, 41],
          [-36, 39, 39],
          [-27, 23, 23],
        ],
        coral,
        12,
      )}
      {sweep(
        [
          [-51, 26, 26],
          [-44, 45, 45],
          [-40, 45, 45],
          [-38, 40, 40],
        ],
        brass,
        12,
      )}
      {sweep(
        [
          [-73, 8, 8],
          [-68, 18, 18],
          [-59, 24, 24],
          [-50, 25, 25],
        ],
        lagoon,
      )}
      {[-1.45, -0.83, -0.21, 0.41, 1.03].map((a) => (
        <g key={a}>{gem([39 * Math.sin(a), -39, 39 * Math.cos(a)], 4.4, 4.4, porcelain, 6)}</g>
      ))}
    </g>
  );
}
function Flask() {
  const m = carve(0.3, 0.22);
  return (
    <>
      {m.sweep(
        [
          [-65, 12, 12],
          [-57, 12, 12],
          [-43, 26, 26],
          [-27, 31, 31],
          [-11, 27, 27],
          [-4, 17, 17],
        ],
        porcelain,
        10,
      )}
      {m.sweep(
        [
          [-42, 27, 27],
          [-28, 32, 32],
          [-13, 29, 29],
          [-5, 18, 18],
        ],
        leaf,
        10,
      )}
      {m.sweep(
        [
          [-77, 15, 15],
          [-62, 13, 13],
        ],
        wood,
        8,
      )}
      {m.sweep(
        [
          [-68, 17, 17],
          [-62, 17, 17],
          [-60, 14, 14],
        ],
        brass,
      )}
      {m.face('#fff7c4', [0, -48, 33], [14, -31, 33], [0, -15, 33], [-14, -31, 33])}
      {m.gem([0, -32, 34], 7, 10, lilac, 4)}
      {m.line('#e8fff4', 3, [-15, -48, 15], [-23, -37, 19], [-25, -30, 19])}
    </>
  );
}
function Bot() {
  const m = carve(0.56, 0.32);
  return (
    <>
      {block(m, midnight, 0, -7, 0, 57, 21, 44, 5)}
      {block(m, coral, 0, -14, 0, 60, 8, 42, 2)}
      {block(m, lagoon, 0, -20, 0, 64, 48, 49, 7)}
      {block(m, midnight, 0, -29, 22, 54, 29, 13, 4)}
      {block(m, coral, 0, -67, 0, 29, 9, 24, 3)}
      {block(m, honey, 0, -73, 0, 20, 4, 16)}
      {[-12, 12].map((x) => (
        <g key={x}>{m.gem([x, -44, 30], 5, 7, lagoon, 4)}</g>
      ))}
      {[-1, 1].map((i) => (
        <g key={i}>{block(m, midnight, -29, -32, i * 6, 8, 17, 5, 1)}</g>
      ))}
    </>
  );
}

function Racer() {
  const angle = 0.84,
    pitch = 0.58;
  const m = carve(angle, pitch);
  const wheel = carve(angle - Math.PI / 2, pitch);
  const tires = (side: number) =>
    [-33, 32].map((z) => (
      <g key={z}>
        {disc(wheel, midnight, [z, -12, side * 23 - 6], 12, 14)}
        {side > 0 && disc(wheel, brass, [z, -12, 32], 6, 2, 8)}
      </g>
    ));
  return (
    <g transform="translate(0 -19) scale(.88)">
      {tires(-1)}
      {block(m, midnight, 0, -8, 0, 28, 6, 86)}
      {block(m, coral, 0, -13, -10, 35, 16, 46, 5)}
      {m.sweep(
        [
          [-40, 12, 8, 0, 21],
          [2, 15, 10, 0, 21],
          [24, 9, 6, 0, 16],
          [52, 5, 4, 0, 15],
        ],
        coral,
        8,
        'z',
      )}
      {block(m, honey, 0, -7, 48, 51, 4, 12)}
      {block(m, coral, 0, -8, 49, 30, 5, 13)}
      {block(m, midnight, 0, -16, -41, 14, 16, 7)}
      {block(m, coral, 0, -31, -41, 57, 7, 14, 2)}
      {block(m, porcelain, 0, -33, -37, 57, 5, 4)}
      {m.gem([0, -28, -5], 11, 7, midnight)}
      {m.gem([0, -33, -6], 8, 8, lagoon)}
      {m.line('#fff7ba', 3, [0, -26, 14], [0, -20, 48])}
      {tires(1)}
    </g>
  );
}
function Jet() {
  const m = carve(-0.59, 0.78);
  function wing(i: number) {
    return (
      <>
        {m.face('#5693bc', [0, -4, -14], [i * 49, -7, 14], [i * 49, -6, 26], [0, -4, 9])}
        {m.face('#fffde6', [0, -9, -16], [i * 49, -11, 14], [i * 49, -10, 22], [0, -8, 7])}
        {m.face('#ffc368', [i * 40, -11, 9], [i * 49, -11, 14], [i * 49, -10, 22], [i * 40, -10, 19])}
        {m.face('#8ad8ef', [0, -10, 26], [i * 22, -11, 44], [i * 22, -10, 50], [0, -10, 42])}
        {m.sweep(
          [
            [-3, 5, 5, i * 22, 4],
            [10, 5, 5, i * 22, 4],
          ],
          coral,
          8,
          'z',
        )}
      </>
    );
  }
  return (
    <g transform="translate(0 -36) scale(.97)">
      {wing(1)}
      {m.sweep(
        [
          [-57, 1, 1, 0, 11],
          [-47, 7, 7, 0, 11],
          [-30, 10, 10, 0, 11],
          [13, 10, 10, 0, 11],
          [46, 3, 4, 0, 11],
        ],
        porcelain,
        8,
        'z',
      )}
      {m.sweep(
        [
          [-57, 1, 1, 0, 11],
          [-44, 8, 8, 0, 11],
        ],
        coral,
        8,
        'z',
      )}
      {m.gem([0, -16, -32], 7, 6, midnight)}
      {wing(-1)}
      {m.face('#f96452', [0, -14, 15], [0, -34, 41], [0, -34, 46], [0, -13, 43])}
      {m.face('#ffbf63', [0, -14, 15], [0, -34, 41], [-3, -14, 41])}
    </g>
  );
}
function Equilibrium() {
  const m = carve(-0.4, 0.32);
  return (
    <>
      {m.sweep(
        [
          [-31, 6, 6],
          [-5, 26, 22],
          [-2, 26, 22],
        ],
        coral,
        4,
      )}
      {m.sweep(
        [
          [-7, 27, 22],
          [-3, 27, 22],
        ],
        brass,
        4,
      )}
      <g transform="rotate(13 0 -33)">
        {block(m, porcelain, 0, -28, 0, 101, 11, 23, 2)}
        {block(m, brass, 0, -31, 0, 101, 5, 24)}
        {m.gem([19, -59, 0], 22, 21, lagoon, 7)}
      </g>
      {disc(m, midnight, [0, -27, 7], 10, 6)}
      {disc(m, brass, [0, -27, 14], 6, 2)}
    </>
  );
}
function Aqueduct() {
  const m = carve(-0.5, 0.31);
  return (
    <>
      {[-40, 0, 40].map((x) => (
        <g key={x}>
          {block(m, peach, x, -2, 0, 15, 42, 21)}
          {block(m, honey, x, -3, 0, 19, 7, 25)}
          {block(m, coral, x, -35, 0, 19, 8, 25)}
        </g>
      ))}
      {[-20, 20].map((x) => (
        <g key={x}>
          {Array.from({ length: 7 }, (_, i) => {
            const p = (angle: number, r: number, z: number): Point => [
              x + r * Math.cos((angle * Math.PI) / 7),
              -24 - r * Math.sin((angle * Math.PI) / 7),
              z,
            ];
            return (
              <g key={i}>
                {m.face('#874157', p(i, 13, 10), p(i + 1, 13, 10), p(i + 1, 13, -10), p(i, 13, -10))}
                {m.face(
                  i % 2 ? '#ffd49c' : '#efaa7c',
                  p(i, 13, 11),
                  p(i, 21, 11),
                  p(i + 1, 21, 11),
                  p(i + 1, 13, 11),
                )}
              </g>
            );
          })}
        </g>
      ))}
      {block(m, peach, 0, -40, 0, 100, 16, 24)}
      {block(m, honey, 0, -53, 0, 104, 7, 27)}
      {block(m, lagoon, 0, -59, 0, 100, 6, 24)}
      {block(m, porcelain, 0, -52, 12, 103, 6, 4)}
      {disc(m, wood, [0, -58, 15], 16, 8)}
      {disc(m, brass, [0, -58, 23], 13, 3)}
      {m.line('#4b314c', 4, [-7, -58, 27], [7, -58, 27])}
      {m.line('#4b314c', 4, [0, -65, 27], [0, -51, 27])}
    </>
  );
}

function Wired() {
  const m = carve(0.34, 0.32);
  const cord: Point[] = [
    [-28, -33, 0],
    [-29, -52, 0],
    [-19, -62, 0],
    [-4, -61, 0],
    [15, -43, 0],
    [25, -42, 0],
    [31, -50, 0],
    [31, -67, 0],
  ];
  return (
    <>
      {m.line('#702a4b', 13, ...cord)}
      {m.line('#ff6551', 10, ...cord)}
      {m.line('#ffb85e', 3, ...cord.map(([x, y, z]): Point => [x - 2, y - 2, z + 2]))}
      {[-1, 1].map((i) => {
        const x = i * 30,
          y = -40 - i * 22;
        return (
          <g key={i}>
            {disc(m, peach, [x, y, -9], 20, 18, 6)}
            {disc(m, brass, [x, y, 9], 20, 4, 6)}
            {disc(
              m,
              i === 1 ? ['#d8fff9', '#bafff3', '#99ffe5', '#65d4d8', '#319ab1'] : honey,
              [x, y, 13],
              16,
              5,
              6,
            )}
            {m.line('#232548', 4, [x - 8, y, 19], [x + 8, y, 19])}
            {i === -1 && m.line('#232548', 4, [x, y - 8, 19], [x, y + 8, 19])}
          </g>
        );
      })}
    </>
  );
}
function Beacon() {
  const m = carve(0.33, 0.18);
  return (
    <>
      {block(m, brass, 0, -3, 0, 42, 8, 22, 2)}
      {m.line('#783b45', 11, [0, -9, 0], [32, -41, 0], [0, -75, 0], [-32, -41, 0], [0, -9, 0])}
      {m.line('#ffcb6d', 7, [0, -9, 4], [32, -41, 4], [0, -75, 4], [-32, -41, 4], [0, -9, 4])}
      {[
        [0, -71],
        [-30, -41],
        [30, -41],
        [0, -13],
      ].map(([x, y], i) => (
        <g key={i}>
          {disc(m, brass, [x, y, -9], 16, 16)}
          {disc(m, midnight, [x, y, 7], 15, 4)}
          {m.gem([x, y, 15], 13, 13, i === 2 ? lagoon : leaf, 8)}
        </g>
      ))}
    </>
  );
}
function Oddity() {
  const m = carve(-0.4, 0.23);
  return (
    <>
      {[
        [0, -72],
        [-30, -43],
        [30, -43],
        [0, -14],
      ].map(([x, y], i) => (
        <g key={i}>
          {i === 2
            ? m.gem([x, y, 0], 18, 17, coral, 6)
            : m.sweep(
                [
                  [y - 19, 0.6, 0.6, x],
                  [y, 19, 19, x],
                  [y + 18, 0.6, 0.6, x],
                ],
                porcelain,
                5,
              )}
        </g>
      ))}
    </>
  );
}
function Inlay() {
  const m = carve(0.53, 0.35);
  const shard = (color: Paint, ...points: [number, number][]) => {
    const edge = (z: number) => points.map(([x, y]): Point => [x, y - 43, z]);
    return (
      <g>
        {points.map(([x, y], i) => {
          const [u, v] = points[(i + 1) % points.length];
          return (
            <g key={i}>
              {m.face(
                color[y > v ? 3 : 4],
                [x, y - 43, -10],
                [u, v - 43, -10],
                [u, v - 43, 9],
                [x, y - 43, 9],
              )}
            </g>
          );
        })}
        {m.face(color[1], ...edge(9))}
        {m.face(color[2], ...edge(9).map(([x, y, z]): Point => [x * 0.92, (y + 43) * 0.92 - 43, z]))}
      </g>
    );
  };
  return (
    <>
      {shard(lilac, [0, 0], [47, 0], [23, 24])}
      {shard(brass, [0, 0], [23, 24], [0, 48], [-24, 24])}
      {shard(porcelain, [0, -48], [47, 0], [0, 0])}
      {shard(coral, [0, -48], [0, 0], [-24, 24], [-47, 0])}
    </>
  );
}
function Coin() {
  const m = carve(-0.61, 0.25);
  return (
    <>
      {disc(m, brass, [0, -42, -10], 41, 18, 12)}
      {disc(m, wood, [0, -42, 8], 36, 1, 12)}
      {disc(m, honey, [0, -42, 10], 33, 4, 12)}
      {m.face('#fff4bf', [0, -69, 15], [20, -42, 15], [0, -18, 15], [-20, -42, 15])}
      {m.face('#f9ad47', [0, -69, 15], [20, -42, 15], [0, -18, 15])}
      {m.gem([0, -42, 15], 7, 8, midnight)}
    </>
  );
}
function RuneStone() {
  const m = carve(0.5, 0.2);
  const stone = (radius: number, z: number): Point[] =>
    Array.from({ length: 5 }, (_, i) => {
      const a = (i * Math.PI * 2) / 5;
      return [radius * Math.sin(a), -45 - radius * Math.cos(a), z];
    });
  const back = stone(42, -11),
    front = stone(42, 10);
  const star: Point[] = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 9 : 20;
    return [r * Math.sin(a), -45 - r * Math.cos(a), 14];
  });
  return (
    <>
      {back.map((v, i) => (
        <g key={i}>
          {m.face(i === 4 ? '#458e8c' : '#185175', v, back[(i + 1) % 5], front[(i + 1) % 5], front[i])}
        </g>
      ))}
      {m.face('#a7ffe1', ...front)}
      {m.face('#23777c', ...stone(37, 11))}
      {m.face('#143866', ...stone(30, 12))}
      {m.face('#066469', ...stone(27, 13))}
      {m.face('#fff0ad', ...star)}
      {block(m, brass, 0, -2, 9, 40, 25, 29, 4)}
      {block(m, midnight, 0, -4, 20, 33, 21, 12, 3)}
      {m.line(
        '#fff6c8',
        3,
        [-6, -21, 27],
        [5, -21, 27],
        [-1, -15, 27],
        [5, -14, 27],
        [6, -11, 27],
        [3, -7, 27],
        [-5, -7, 27],
      )}
    </>
  );
}
function Rosette() {
  const m = carve(0.23, 0.18);
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => {
        const tip = (a: number, r: number, z: number): Point => [Math.sin(a) * r, -44 + Math.cos(a) * r, z];
        const a = (Math.PI * i) / 4;
        const peak = tip(a, 46, 0),
          lo = tip(a - 0.4, 23, 0),
          hi = tip(a + 0.4, 23, 0),
          mid = tip(a, 15, 21);
        return (
          <g key={i}>
            {m.face('#ba5368', lo, tip(a, 46, -9), peak)}
            {m.face('#ffc092', lo, peak, mid)}
            {m.face('#fff2bd', peak, hi, mid)}
            {m.face('#d75a5c', lo, hi, mid)}
            {m.face('#f49876', lo, mid, [0, -44, 20])}
            {m.face('#ffe5be', hi, mid, [0, -44, 20])}
          </g>
        );
      })}
      {m.gem([0, -44, 17], 18, 18, peach)}
    </>
  );
}

function Windmill() {
  const m = carve(0.3, 0.26);
  return (
    <>
      {m.sweep(
        [
          [-52, 18, 18],
          [-10, 28, 28],
          [-4, 28, 28],
        ],
        honey,
        8,
      )}
      {m.sweep(
        [
          [-10, 28, 28],
          [-5, 29, 29],
        ],
        wood,
        8,
      )}
      {m.sweep(
        [
          [-85, 1, 1],
          [-61, 26, 26],
          [-58, 26, 26],
        ],
        coral,
        8,
      )}
      {block(m, wood, 0, -7, 24, 12, 18, 5, 1)}
      {block(m, midnight, -15, -23, 16, 6, 11, 4, 1)}
      {[0, 1, 2, 3].map((i) => {
        const angle = (i * Math.PI) / 2 + 0.75;
        const p = (x: number, y: number, z: number): Point => [
          x * Math.cos(angle) + y * Math.sin(angle),
          -51 + x * Math.sin(angle) - y * Math.cos(angle),
          z,
        ];
        return (
          <g key={i}>
            {m.face('#743342', p(-3, 0, 23), p(1, 0, 23), p(12, 43, 23), p(-3, 43, 23))}
            {m.face('#f18a55', p(-3, 43, 23), p(12, 43, 23), p(12, 43, 27), p(-3, 43, 27))}
            {m.face('#8f4940', p(-3, 0, 27), p(2, 0, 27), p(15, 43, 27), p(-3, 43, 27))}
            {m.face('#fffacd', p(1, 14, 28), p(5, 14, 28), p(12, 40, 28), p(1, 40, 28))}
          </g>
        );
      })}
      {disc(m, wood, [0, -51, 26], 8, 5)}
      {m.gem([0, -51, 33], 5, 5, brass)}
    </>
  );
}
function Peaks() {
  const m = carve(-0.45, 0.31);
  return (
    <>
      {m.sweep(
        [
          [-67, 1, 1, 25],
          [-6, 30, 30, 25],
        ],
        lilac,
        5,
      )}
      {m.sweep(
        [
          [-82, 1, 1, -12],
          [-5, 46, 45, -12],
        ],
        lilac,
        6,
      )}
      {m.sweep(
        [
          [-82, 1, 1, -12],
          [-52, 19, 19, -12],
        ],
        porcelain,
        6,
      )}
      {m.line('#65364a', 3, [-12, -80, 0], [-12, -101, 0])}
      {m.face('#fe6358', [-12, -101, 0], [19, -94, -3], [-12, -86, 0])}
    </>
  );
}
function Rider() {
  const m = carve(0.38, 0.16);
  const legs = (z: number) =>
    [-22, 20].map((x) => (
      <g key={x}>
        {m.sweep(
          [
            [-33, 9, 8, x, z],
            [-21, 5, 5, x, z],
            [-4, 4, 4, x + 3, z],
          ],
          wood,
          6,
        )}
        {m.sweep(
          [
            [-9, 4, 4, x + 3, z],
            [-2, 6, 5, x + 4, z],
          ],
          midnight,
          6,
        )}
      </g>
    ));
  return (
    <>
      {m.line('#4b2b42', 8, [-22, -40, 0], [-40, -37, 0], [-49, -16, 0])}
      {legs(-9)}
      {m.sweep(
        [
          [-47, 26, 10],
          [-40, 34, 16],
          [-28, 31, 15],
          [-23, 20, 11],
        ],
        wood,
        8,
      )}
      {m.sweep(
        [
          [-68, 6, 9, 30],
          [-52, 9, 10, 25],
          [-32, 13, 13, 17],
        ],
        wood,
        6,
      )}
      {m.sweep(
        [
          [-78, 0.5, 0.5, 30],
          [-62, 5, 6, 30],
        ],
        wood,
        4,
      )}
      {m.sweep(
        [
          [-68, 6, 10, 33],
          [-59, 15, 10, 40],
          [-51, 8, 8, 48],
        ],
        peach,
        6,
      )}
      {m.gem([36, -62, 9], 2, 2, midnight, 4)}
      {legs(9)}
      {block(m, coral, -4, -33, 0, 27, 13, 33, 2)}
      {m.face('#ffbc45', [-12, -67, 2], [-33, -49, 7], [-5, -47, 12])}
      {m.sweep(
        [
          [-69, 8, 8, -5],
          [-47, 14, 12, -7],
        ],
        lagoon,
        6,
      )}
      {m.gem([-5, -76, 0], 11, 12, honey)}
      {m.sweep(
        [
          [-94, 1, 1, -6],
          [-80, 17, 17, -5],
        ],
        midnight,
        7,
      )}
      {m.line('#213363', 8, [-8, -50, 6], [4, -43, 16], [0, -28, 18])}
      {m.line('#ffe5ac', 2, [0, -62, 9], [14, -48, 11], [46, -55, 8])}
      {m.line('#329fb9', 7, [-3, -62, 9], [6, -52, 17], [14, -52, 11])}
      {block(m, porcelain, -21, -33, 15, 16, 11, 4)}
      {m.line('#c65158', 1.5, [-29, -44, 18], [-21, -38, 18], [-13, -44, 18])}
    </>
  );
}

// Static projections can be shared by every card, with no WebGL contexts
// or per-frame rendering for the game library.
export const miniatures = {
  'stray-dispatch': <Rider />,
  'train-of-thought': <Equilibrium />,
  'wake-memory': <Flask />,
  'split-even': <Scout />,
  'breaker-box': <Aqueduct />,
  'shadow-trail': <Coin />,
  'snap-twin': <Rosette />,
  'pond-watch': <Bot />,
  'split-axis': <Jet />,
  reasonable: <RuneStone />,
  parallax: <Windmill />,
  vanguard: <Racer />,
  monolith: <Peaks />,
  constellations: <Wired />,
  shapesmith: <Inlay />,
  oddity: <Oddity />,
  windward: <Beacon />,
  janus: (
    <>
      <g transform="translate(12 -16) scale(1.12)">
        <Token symbol="Z" paint={lilac} />
      </g>
      <g transform="translate(-13 -1) scale(1.12)">
        <Token symbol="A" paint={honey} />
      </g>
    </>
  ),
  crosswire: (
    <>
      <g transform="translate(-26 -18) scale(.87)">
        <Token symbol="3" paint={porcelain} />
      </g>
      <g transform="translate(25 -18) scale(.87)">
        <Token symbol="3" paint={porcelain} />
      </g>
      <Token symbol="3" paint={lagoon} />
    </>
  ),
};
