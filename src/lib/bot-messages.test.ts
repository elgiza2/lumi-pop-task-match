import { describe, expect, it } from "vitest";
import { buildHintMessage, buildStartMessage, parseStartParam } from "./bot-messages";


describe("start message", () => {
  it("greets the user by name and escapes markup", () => {
    expect(buildStartMessage("<b>Omar</b>", null).text).toContain("&lt;b&gt;Omar&lt;/b&gt;");
    expect(buildStartMessage("   ", null).text).not.toContain("LUMI Miner,");
  });

  it("mentions the inviter only when the start payload carries one", () => {
    expect(buildStartMessage("Omar", 42).text).toContain("friend's invite");
    expect(buildStartMessage("Omar", null).text).not.toContain("friend's invite");
  });

  it("opens the specified bot Mini App link", () => {
    expect(buildStartMessage("Omar", null).keyboard[0]?.[0]).toMatchObject({
      url: "https://t.me/Ceyominibot?startapp",
    });
  });

  it("has a plain-link fallback if the Mini App button is refused", () => {
    const { fallbackKeyboard } = buildStartMessage("Omar", null);
    expect(fallbackKeyboard[0]?.[0]).toMatchObject({ url: expect.stringMatching(/^https:\/\//) });
  });

  it("keeps the fallback hint short", () => {
    expect(buildHintMessage().text).toContain("/start");
  });


});

describe("start payload", () => {
  it("reads the inviter id from /start r<id>", () => {
    expect(parseStartParam("/start r6657246146")).toBe(6657246146);
  });

  it("ignores plain /start and anything that is not an invite code", () => {
    expect(parseStartParam("/start")).toBeNull();
    expect(parseStartParam("/start ston")).toBeNull();
    expect(parseStartParam("/start rabc")).toBeNull();
    expect(parseStartParam("hello")).toBeNull();
  });
});

import { postForDay as dayPost } from "./bot-messages";
import { dueSlot } from "./lumi-bot.server";
describe("two daily posts", () => {
  it("morning and evening posts differ", () => {
    const d = new Date("2026-12-05T10:00:00Z");
    expect(dayPost(d, 0).caption).not.toBe(dayPost(d, 1).caption);
  });
  it("slots open at 09:00 and 18:00 UTC", () => {
    expect(dueSlot(new Date("2026-12-05T08:59:00Z"))).toBeNull();
    expect(dueSlot(new Date("2026-12-05T09:00:00Z"))).toBe(0);
    expect(dueSlot(new Date("2026-12-05T18:00:00Z"))).toBe(1);
  });
});
