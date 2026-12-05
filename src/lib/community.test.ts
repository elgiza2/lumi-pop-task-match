import { describe, expect, it } from "vitest";
import { channelCode, channelInviteLink } from "./community";

describe("channel invite links", () => {
  const code = "0ba1e872-d3f1-4527-84e7-85a906768f17";
  it("round-trips a channel referral code through the start payload", () => {
    const payload = channelInviteLink(code).split("start=")[1];
    expect(channelCode(payload)).toBe(code);
  });
  it("ignores personal referral payloads", () => expect(channelCode("r12345")).toBeNull());
});
