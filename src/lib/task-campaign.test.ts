import { expect, it } from "vitest";
import { TASK_CAMPAIGN_FEE_GRAM, TASK_CAMPAIGN_TARGET } from "./task-campaign";
it("adding a task costs 1 GRAM, not a per-user reward", () => {
  expect(TASK_CAMPAIGN_FEE_GRAM).toBe(1);
});
it("a task campaign targets 1000 users", () => {
  expect(TASK_CAMPAIGN_TARGET).toBe(1000);
});import { campaignTier } from "./task-campaign";
it("1,000 users costs 1 TON and more users need a larger tier", () => {
  expect(campaignTier(1000)?.price).toBe(1);
  expect(campaignTier(5000)?.price).toBe(4);
  expect(campaignTier(1234)).toBeNull();
});
