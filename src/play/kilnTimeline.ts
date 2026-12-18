import { rules, type Order } from './rules/Kiln.js';

type Shift = ReturnType<typeof rules.init>;
type Firing = { start: number; oven: number };
const calendar = new WeakMap<Shift, Firing[]>();

// Record only accepted jobs. An oven's free turn also moves when waiting,
// so it cannot tell us when an earlier pot fired. Replayed inputs pass
// through the same observer as live play, without changing the solver state.
export const workshopRules: typeof rules = {
  ...rules,
  init(r) {
    const shift = rules.init(r);
    calendar.set(shift, []);
    return shift;
  },
  act(r, input) {
    const shift = r.state,
      used = shift.used;
    const start = decision(shift);
    rules.act(r, input);
    if (shift.used !== used) {
      const oven = shift.ovens.findIndex((o) => o.item === shift.last);
      calendar.get(shift)![shift.last] = { start, oven };
    }
  },
};

export function decision(s: Shift) {
  // Let the last firing finish even when there are no more decisions.
  const free = s.ovens.map((o) => o.free);
  return s.review ? Math.max(...free) : Math.min(...free);
}
export const lastStart = (order: Order) => order.due - order.length + 1;

export function timeline(s: Shift, turn: number) {
  const jobs = calendar.get(s)!;
  return s.orders.map((order, i) => {
    const job = jobs[i];
    const finish = job ? job.start + order.length - 1 : 0;
    const done = job ? Math.min(order.length, turn - job.start) : 0;
    const status = job
      ? finish < turn
        ? 'Completed'
        : 'Firing'
      : turn > lastStart(order)
        ? 'Expired'
        : turn < order.start
          ? 'Upcoming'
          : 'Available';
    return { i, order, job, finish, status, done, left: order.length - done };
  });
}
