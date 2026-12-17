// Rule IDs follow the six tiers in the game brief. A rule only gets to see
// the relationship between stones, never an individual color, digit or side.
export type RuneData = { shape: number; color: number; symbol: number; number: number };
export type Comparison = { left: RuneData; right: RuneData };
export const features = ['shape', 'color', 'symbol', 'number'] as const;
export const tiers = ['Beginner', 'Easy', 'Intermediate', 'Advanced', 'Hard', 'Expert'];
type Feature = (typeof features)[number];
export type Relation = Record<Feature, boolean> & { adjacent: boolean; double: boolean };

export function compare({ left, right }: Comparison): Relation {
  return {
    shape: left.shape === right.shape,
    color: left.color === right.color,
    symbol: left.symbol === right.symbol,
    number: left.number === right.number,
    adjacent: Math.abs(left.number - right.number) === 1,
    double: left.number === 2 * right.number || right.number === 2 * left.number,
  };
}

export type Law = {
  id: number;
  tier: number;
  text: string;
  test: (r: Relation) => boolean;
};

function buildLibrary() {
  const laws: Law[] = [];
  function add(tier: number, text: string, test: Law['test']) {
    laws.push({ id: laws.length + 1, tier, text, test });
  }
  const pairs = features.flatMap((a, i) => features.slice(i + 1).map((b) => [a, b] as const));
  const faceCount = (r: Relation) => Number(r.shape) + Number(r.color) + Number(r.symbol);
  const count = (r: Relation) => faceCount(r) + Number(r.number);

  for (const f of features) {
    add(1, 'The ' + f + 's must match.', (r) => r[f]);
    add(1, 'The ' + f + 's must differ.', (r) => !r[f]);
  }
  add(1, 'All four properties must match.', (r) => count(r) === 4);
  add(1, 'All four properties must differ.', (r) => count(r) === 0);

  for (const [a, b] of pairs) add(2, 'The ' + a + ' and ' + b + ' must both match.', (r) => r[a] && r[b]);
  for (const [a, b] of pairs) add(2, 'The ' + a + ' and ' + b + ' must both differ.', (r) => !r[a] && !r[b]);

  for (const [a, b] of pairs) {
    add(3, 'The ' + a + 's must match and the ' + b + 's must differ.', (r) => r[a] && !r[b]);
    add(3, 'The ' + a + 's must differ and the ' + b + 's must match.', (r) => !r[a] && r[b]);
  }

  for (const [a, b] of pairs)
    add(4, 'The ' + a + ' or ' + b + ' must match. Both can match.', (r) => r[a] || r[b]);
  for (const [a, b] of pairs)
    add(4, 'Either the ' + a + ' or the ' + b + ' must match. Exactly one can match.', (r) => r[a] !== r[b]);

  add(5, 'Exactly one of the four properties must match.', (r) => count(r) === 1);
  add(5, 'Exactly two properties must match.', (r) => count(r) === 2);
  add(5, 'Exactly three properties must match.', (r) => count(r) === 3);
  add(5, 'At least two properties must match.', (r) => count(r) >= 2);
  add(5, 'At least three properties must match.', (r) => count(r) >= 3);
  add(5, 'At most one property can match.', (r) => count(r) <= 1);

  add(
    6,
    'Shapes must match. Colors or symbols must also match, or both.',
    (r) => r.shape && (r.color || r.symbol),
  );
  add(
    6,
    'Colors must match. Exactly one of shape and symbol must match.',
    (r) => r.color && r.shape !== r.symbol,
  );
  add(6, 'Numbers must match. Shapes and colors must both differ.', (r) => r.number && !r.shape && !r.color);
  add(
    6,
    'Numbers must differ. Exactly one of shape, color and symbol must match.',
    (r) => !r.number && faceCount(r) === 1,
  );
  add(
    6,
    'Numbers must match. Exactly two of shape, color and symbol must match.',
    (r) => r.number && faceCount(r) === 2,
  );
  add(
    6,
    'Either shape and color both match, or symbol and number both match. Only one pair can match.',
    (r) => (r.shape && r.color) !== (r.symbol && r.number),
  );
  add(6, 'Shapes must match and the numbers must be one apart.', (r) => r.shape && r.adjacent);
  add(
    6,
    'Colors must differ, symbols must match and one number must be twice the other.',
    (r) => !r.color && r.symbol && r.double,
  );
  return laws;
}

export const laws = buildLibrary();

export function compatible(rule: number, pair: Comparison) {
  return laws[rule - 1].test(compare(pair));
}
