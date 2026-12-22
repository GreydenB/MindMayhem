import { type Rules, choice } from '../engine.js';
const groups = [
  'echo area idea oven edge iris isle army unit open acre east',
  'lake rain bird sand moon road book wind salt tree wave fish',
  'ant owl ice egg ear oak arm air ink ape',
  'cat map sun red fox sky bat cup bee hat',
  'apple olive actor earth ocean onion under eagle ivory arrow',
  'river chair bread pearl train house cloud dress smile green',
].map((x) => x.split(' '));
// Preserve both answers when swapping a word: even/odd length and vowel/consonant.
const longer = [['alliance', 'animal'], ['festival', 'mountain'], ['emerald', 'octagon'], ['compass', 'journey']];
const dailyLonger = [
  ['animal', 'island', 'orange', 'insect', 'engine', 'anchor'],
  ['garden', 'pencil', 'castle', 'bridge', 'basket', 'rocket'],
  ['octopus', 'airport', 'evening', 'apricot', 'iceberg', 'emerald'],
  ['rainbow', 'picture', 'blanket', 'dolphin', 'pumpkin', 'lantern'],
];
type Word = { word: string; top: boolean; limit: number };
export const rules: Rules<Word> = {
  chime: 554,
  duration: 45000,
  rounds: 25,
  dailyRounds: 36,
  init(r) {
    const k = r.round % 8,
      block = Math.floor(r.round / 8);
    const kind = r.rng('balance', block).shuffle([0, 0, 1, 1, 2, 3, 4, 5])[k];
    const bag = r.rng('words' + kind, block).shuffle(groups[kind]);
    // Eight short words, then one longer word in the next eight, then two per eight.
    // Leave at least two short words between them, even across block boundaries.
    const long = r.pacedDaily
      ? r.round >= 12 && k % 4 === 1 + r.rng('length', Math.floor(r.round / 4)).int(2)
      : r.level >= 4 && r.rng('complexity').chance((r.level - 3) / 10);
    const pool = r.pacedDaily ? dailyLonger : longer;
    const word = long ? r.rng('long').pick(pool[kind < 2 ? kind : 2 + kind % 2]) : bag[k];
    const switchChance = r.pacedDaily ? 0.2 + r.level * 0.03 : 0.14 + r.level * 0.06;
    const top =
      r.round === 0
        ? r.rng('side').chance(0.5)
        : r.rng('switch').chance(switchChance) !== r.state.top;
    const switchMs = r.round && top !== r.state.top ? 200 : 0;
    const readingMs = Math.max(0, word.length - 4) * (top ? 150 : 75);
    const limit = r.dailyWindow(Math.max(1450, 3550 - r.level * 175 - r.round * 12), 3500, 2250, switchMs + readingMs);
    if (!r.untimed) r.wait(limit);
    return { word, top, limit };
  },
  act(r, input) {
    if (choice(input, 2) < 0) return;
    const { word, top } = r.state,
      yes = top ? word.length % 2 === 0 : /^[aeiou]/.test(word);
    r.rapid((input === '0') === yes, 29);
    r.next();
  },
  alarm(r) {
    r.timeout('Time up');
  },
};
