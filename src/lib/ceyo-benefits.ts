import { characterPurchase, FREE_CHARACTER } from './character-purchase';
import { characters, type CharacterId } from './experience';
export const PASS_CAPACITY = 50000;
export const PASS_PRICE = 0.1;
export const PASS_FRIENDS = 1;
export function ownedCharacter(id: string, owned: readonly string[]): CharacterId {
  const found = characters.find(x => x.id === id);
  return found && (id === FREE_CHARACTER || owned.includes(id)) ? found.id : FREE_CHARACTER;
}
export function miningMultiplier(id: CharacterId) { return 1 + characterPurchase(id).upgrades.mining / 100; }
export function boostedReward(reward: number, id: CharacterId) { return Math.round(reward * (1 + characterPurchase(id).upgrades.rewards / 100) * 10000) / 10000; }
export function remainingDailySpins(id: CharacterId, used: number) { return Math.max(0, characterPurchase(id).upgrades.spins - used); }
export function passEligible(payment: boolean, community: boolean, friends: number, issued: number) { return payment && community && friends >= PASS_FRIENDS && issued < PASS_CAPACITY; }