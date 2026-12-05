import type { CharacterId } from "./experience";

export const FREE_CHARACTER: CharacterId = "ghost";
const prices: Record<CharacterId, number> = {
  ghost: 0, drop: 3, flower: 25, star: 100, clover: 250,
  cloud: 500, cat: 1000, droid: 2000, alien: 3500, mech: 5000,
};
/** Upgrade figures shown on each character card. */
const upgrades: Record<CharacterId, { mining: number; spins: number; rewards: number }> = {
  ghost: { mining: 0, spins: 0, rewards: 0 },
  drop: { mining: 5, spins: 1, rewards: 2 },
  flower: { mining: 10, spins: 1, rewards: 5 },
  star: { mining: 20, spins: 2, rewards: 8 },
  clover: { mining: 30, spins: 2, rewards: 10 },
  cloud: { mining: 45, spins: 3, rewards: 15 },
  cat: { mining: 60, spins: 3, rewards: 20 },
  droid: { mining: 80, spins: 4, rewards: 25 },
  alien: { mining: 100, spins: 5, rewards: 35 },
  mech: { mining: 150, spins: 7, rewards: 50 },
};
export function characterPurchase(id: CharacterId) {
  return { free: id === FREE_CHARACTER, currency: "GRAM" as const, price: prices[id], upgrades: upgrades[id] };
}
