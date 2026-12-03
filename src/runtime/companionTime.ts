export const TRIAL_MS = 5 * 60 * 1000;
export type Trial = { startedAt: number };
export function isChatOpen(now: number, trial: Trial | null = null): boolean {
  const hour = new Date(now + 8 * 60 * 60 * 1000).getUTCHours();
  return hour >= 22 || hour < 1 ||
    (trial !== null && Number.isFinite(trial.startedAt) &&
      now >= trial.startedAt && now - trial.startedAt < TRIAL_MS);
}
export function startTrial(previous: Trial | null, now: number): Trial {
  return previous ?? { startedAt: now };
}
