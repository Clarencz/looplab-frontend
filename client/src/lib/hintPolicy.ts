/**
 * Struggle first, then hints, never answers.
 *
 * The roadmap's advice: give a problem twenty minutes on your own, then ask for a
 * hint, not the answer (students whose AI tutor gave only hints kept their exam
 * scores; students given answers did 17% worse; Bastani et al., PNAS 2025).
 * Each hint tier unlocks after some time on the problem OR a few honest wrong
 * attempts, whichever comes first. Solutions only appear after solving.
 */
export const HINT_POLICY = {
  /** Minutes per hint tier. Guided levels are gentler. */
  minutesPerTier: { guided: 3, solo: 10 },
  /** Wrong attempts per hint tier. */
  attemptsPerTier: 2,
};

export function hintStatus(
  tier: number,
  opts: { guided: boolean; startedAt?: number; wrongAttempts: number; now: number }
): { unlocked: boolean; msLeft: number; attemptsLeft: number } {
  const minutes = opts.guided ? HINT_POLICY.minutesPerTier.guided : HINT_POLICY.minutesPerTier.solo;
  const needMs = minutes * 60_000 * (tier + 1);
  const elapsed = opts.startedAt ? opts.now - opts.startedAt : 0;
  const needAttempts = HINT_POLICY.attemptsPerTier * (tier + 1);
  const unlocked = elapsed >= needMs || opts.wrongAttempts >= needAttempts;
  return {
    unlocked,
    msLeft: Math.max(0, needMs - elapsed),
    attemptsLeft: Math.max(0, needAttempts - opts.wrongAttempts),
  };
}
