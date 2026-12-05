/** Paid task audience tiers, priced in GRAM (native TON). */
export const TASK_CAMPAIGN_TIERS = [
  { target: 1000, price: 1 },
  { target: 5000, price: 4 },
  { target: 10000, price: 7 },
  { target: 25000, price: 15 },
] as const;
export const TASK_CAMPAIGN_FEE_GRAM = 1;
export const TASK_CAMPAIGN_TARGET = 1000;
export function campaignTier(target: number) {
  return TASK_CAMPAIGN_TIERS.find((tier) => tier.target === target) ?? null;
}
