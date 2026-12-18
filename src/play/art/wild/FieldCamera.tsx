import { brass, carve, midnight, porcelain } from '../carve';

const jade = ['#a0f7dc', '#51c9b6', '#21858a', '#15526a', '#193758'] as const;
const enamel = ['#8c9ed2', '#55688f', '#34385e', '#202043', '#14142d'] as const;
const glass = ['#c0fffb', '#5de5ed', '#3882c8', '#363e98', '#191b52'] as const;

export function FieldCamera() {
  const { sweep, face } = carve(0.62, 0.39);
  // The body and controls stack vertically. The lens extends along the optical axis.
  const plate = (
    y: number,
    width: number,
    depth: number,
    x = 0,
    z = 0,
  ): [number, number, number, number, number] => [y, width * Math.SQRT2, depth * Math.SQRT2, x, z];
  const lens = (paint: typeof brass, ...profile: [depth: number, radius: number][]) =>
    sweep(
      profile.map(([z, r]) => [z, r, r, 2, 34]),
      paint,
      16,
      'z',
    );

  return (
    <svg viewBox="-51 -91 104 101" aria-hidden="true">
      {sweep([plate(-13, 45, 16), plate(-8, 45, 16), plate(-5, 41, 13)], brass, 4)}
      {sweep([plate(-52, 45, 16), plate(-13, 45, 16)], jade, 4)}
      {sweep([plate(-62, 43, 14), plate(-59, 45, 16), plate(-51, 45, 16)], brass, 4)}
      {sweep(
        [
          [-68, 9, 9, 31],
          [-62, 9, 9, 31],
        ],
        midnight,
      )}
      {sweep([plate(-78, 12, 10, 2), plate(-74, 15, 14, 2), plate(-61, 21, 16, 2)], enamel, 4)}
      {face('#ffedc3', [-8, -73, 15], [12, -73, 15], [14, -65, 16], [-10, -65, 16])}
      {face('#fffef0', [-8, -73, 15], [5, -73, 15], [-1, -65, 16], [-10, -65, 16])}
      {sweep(
        [
          [-66, 10, 10, -31, 2],
          [-62, 10, 10, -31, 2],
        ],
        midnight,
      )}
      {sweep(
        [
          [-71, 6, 6, -31, 2],
          [-69, 8, 8, -31, 2],
          [-66, 8, 8, -31, 2],
        ],
        ['#ffd49b', '#ff9565', '#ff6051', '#ce4156', '#892b51'],
      )}
      {sweep(
        [
          plate(-51, 7, 6, -37, 16),
          plate(-47, 10, 9, -37, 16),
          plate(-15, 10, 9, -37, 16),
          plate(-11, 7, 6, -37, 16),
        ],
        enamel,
        4,
      )}
      {face('#ffce78', [-42, -42, 25], [-33, -42, 25], [-33, -39, 25], [-42, -39, 25])}
      {lens(midnight, [16, 26], [23, 26])}
      {lens(brass, [23, 25], [27, 25], [29, 23])}
      {lens(enamel, [29, 21], [36, 21], [38, 24], [48, 24], [50, 22])}
      {lens(porcelain, [50, 21], [51, 20])}
      {lens(midnight, [51, 18], [52, 18])}
      {lens(glass, [52, 15], [56, 11], [57, 8])}
      {lens(midnight, [57, 8], [58, 7])}
      {face('#e6ffff', [-9, -40, 56], [-4, -46, 56], [2, -45, 57], [-4, -37, 58])}
      {face('#9cecff', [5, -24, 57], [14, -32, 56], [11, -24, 56])}
    </svg>
  );
}
