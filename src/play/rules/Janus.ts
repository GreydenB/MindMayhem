import { type Rules, choice } from '../engine.js';
const groups = [
  'echo area idea oven edge iris isle army unit open acre east',
  'lake rain bird sand moon road book wind salt tree wave fish',
  'ant owl ice egg ear oak arm air ink ape',
  'cat map sun red fox sky bat cup bee hat',
  'apple olive actor earth ocean onion under eagle ivory arrow',
  'river chair bread pearl train house cloud dress smile green',
].map((x) => x.split(' '));
type Word = { word: string; top: boolean; limit: number };
export const rules: Rules<Word> = {
  chime: 554,
  duration: 45000,
  rounds: 25,
  init(r) {
    const k = r.round % 8,
      block = Math.floor(r.round / 8);
    const kind = r.rng('balance', block).shuffle([0, 0, 1, 1, 2, 3, 4, 5])[k];
    const bag = r.rng('words' + kind, block).shuffle(groups[kind]);
    const longer = [['alliance', 'animal'], ['festival', 'mountain'], ['emerald', 'octagon'], ['compass', 'journey']];
    const word = r.level >= 4 && r.rng('complexity').chance((r.level - 3) / 10)
      ? r.rng('long').pick(longer[kind < 2 ? kind : 2 + kind % 2]) : bag[k % bag.length];
    const top =
      r.round === 0
        ? r.rng('side').chance(0.5)
        : r.rng('switch').chance(0.14 + r.level * 0.06) !== r.state.top;
    const limit = Math.max(1450, 3550 - r.level * 175 - r.round * 12);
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
    r.judge(false, 0, 'Time up');
    r.next();
  },
};
