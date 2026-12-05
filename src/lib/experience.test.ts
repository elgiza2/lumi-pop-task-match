import { describe, expect, it } from "vitest";
import {
  CAMPAIGN_STARTED_AT,
  LISTING_AT,
  campaignRemaining,
  CONTEST_POOL,
  USER_PRIZE_POOL,
  CHANNEL_PRIZE_POOL,
} from "./experience";
describe("Campaign rules", () => {
  it("listing and distribution are 25 days from the campaign start, never from page load", () => {
    expect(LISTING_AT - CAMPAIGN_STARTED_AT).toBe(25 * 24 * 60 * 60 * 1000);
    expect(campaignRemaining(LISTING_AT + 1000)).toBe(0);
  });
  it("the contest totals 30,000 GRAM", () => {
    expect(CONTEST_POOL).toBe(30000);
    expect(USER_PRIZE_POOL + CHANNEL_PRIZE_POOL).toBe(CONTEST_POOL);
  });
  it("allocates 15,000 GRAM to users", () => expect(USER_PRIZE_POOL).toBe(15000));
  it("allocates 15,000 GRAM to channels", () => expect(CHANNEL_PRIZE_POOL).toBe(15000));
});
