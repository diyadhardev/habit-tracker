/**
 * Encouraging one-liners based on today's completion ratio (0–1).
 */
export function getMomentumMessage(
  doneCount: number,
  totalCount: number
): string {
  if (totalCount === 0) {
    return "Plant your first habit and grow steady momentum today.";
  }

  const ratio = doneCount / totalCount;

  if (doneCount === 0) {
    return "Quiet start — one small win is enough to begin.";
  }
  if (ratio < 0.34) {
    return "Roots are taking hold. Keep stacking gentle wins.";
  }
  if (ratio < 0.67) {
    return "Halfway through today's routine. Steady and calm.";
  }
  if (ratio < 1) {
    return "Almost there — finish strong without rushing.";
  }
  return "Full canopy today. You showed up for every habit.";
}
