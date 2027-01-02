// Minimum spacing for distinct input-bearing boards, in simulation ms.
export function roundSpacing(game: string) {
  if (game === 'oddity') return 150;
  if (['janus', 'crosswire', 'split-axis', 'windward', 'vanguard', 'snap-twin', 'shadow-trail'].includes(game))
    return 90;
  return 40;
}
