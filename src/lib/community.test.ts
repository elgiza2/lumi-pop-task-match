import { describe, expect, it } from "vitest";
import { channelCode, channelInviteLink, canPublishChannel, addChannelBotLink } from "./community";

describe("channel invite links", () => {
  const code = "0ba1e872-d3f1-4527-84e7-85a906768f17";
  it("round-trips a channel referral code through the start payload", () => {
    const payload = channelInviteLink(code).split("start=")[1];
    expect(channelCode(payload)).toBe(code);
  });
  it("ignores personal referral payloads", () => expect(channelCode("r12345")).toBeNull());
});

describe("channel publishing permission", () => {
  it("requires the bot to be an administrator", () => expect(canPublishChannel({ status: "member", can_post_messages: true })).toBe(false));
  it("requires explicit permission to post welcome messages", () => expect(canPublishChannel({ status: "administrator", can_post_messages: false })).toBe(false));
  it("accepts an administrator with posting rights", () => expect(canPublishChannel({ status: "administrator", can_post_messages: true })).toBe(true));
  it("requests posting rights when adding the bot", () => expect(new URL(addChannelBotLink("ceyobot")).searchParams.get("admin")).toBe("post_messages"));
});
