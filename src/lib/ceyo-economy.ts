export const spinModes = [
  { id: 'referral', name: 'Referral spin', price: 0, rewards: [0.25, 0.5, 1, 2, 5] },
  { id: 'classic', name: 'Classic spin', price: 0.1, rewards: [1, 2, 5, 10, 25] },
  { id: 'epic', name: 'Epic spin', price: 0.5, rewards: [5, 10, 25, 50, 100] },
] as const;
export type SpinMode = (typeof spinModes)[number]['id'];
export const spinOdds = [50, 30, 15, 4, 1] as const;
export function spinReward(mode: SpinMode, roll: number) {
  if (!Number.isInteger(roll) || roll < 0 || roll >= 100) throw new Error('Invalid spin roll');
  const selected = spinModes.find(x => x.id === mode);
  if (!selected) throw new Error('Unknown spin');
  let cumulative = 0;
  for (let i=0;i<spinOdds.length;i++) {
    cumulative += spinOdds[i] ?? 0;
    if (roll < cumulative) return selected.rewards[i] ?? 0;
  }
  throw new Error('Invalid odds');
}
export function secureRoll() {
  const bytes = new Uint32Array(1);
  let value = 0;
  do { crypto.getRandomValues(bytes); value = bytes[0] ?? 0; } while(value >= 4294967200);
  return value % 100;
}
