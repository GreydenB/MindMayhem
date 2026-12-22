import { type Rules, range, choice } from '../engine.js';
type Lights = { size: number[]; light: number[]; brightness: boolean; gap: number };
export const rules: Rules<Lights> = {
  duration: 45000,
  rounds: 25,
  dailyRounds: 36,
  init(r) {
    const level = r.progressive ? r.level : Math.min(10, r.level + Math.floor(r.correct / 10)),
      a = r.rng();
    const size = a.shuffle(range(4)),
      light = a.shuffle(range(4)),
      i = size.indexOf(3),
      j = light.indexOf(3);
    if (a.chance(0.45 - 0.03 * level) !== (i === j)) {
      const k = i === j ? (i + 1 + a.int(3)) % 4 : i;
      [light[j], light[k]] = [light[k], light[j]];
    }
    const brightness = r.round ? a.chance(0.16 + 0.057 * level) !== r.state.brightness : a.chance(0.5);
    return { size, light, brightness, gap: 1.12 - 0.037 * level };
  },
  act(r, input) {
    const i = choice(input, 4);
    if (i < 0) return;
    const s = r.state;
    r.rapid((s.brightness ? s.light : s.size)[i] === 3, 33);
    r.next();
  },
};
