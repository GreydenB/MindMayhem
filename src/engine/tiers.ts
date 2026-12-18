/** Permanent mastery. Games can still adjust individual rounds within a session. */
export const MAX_TIER = 10;

export function masteryTier(tier = 1) {
  return Number.isSafeInteger(tier) ? Math.min(MAX_TIER, Math.max(1, tier)) : 1;
}

export function mergeTiers(current: Record<string, number>, incoming: Record<string, number>) {
  const result = { ...current };
  for (const [game, tier] of Object.entries(incoming))
    result[game] = Math.max(masteryTier(current[game]), masteryTier(tier));
  return result;
}
