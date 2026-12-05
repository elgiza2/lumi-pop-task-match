import { describe, expect, it } from "vitest";
import { characterPurchase } from "./character-purchase";
import { characters } from "./experience";

describe("character purchase presentation", () => {
  it("makes only the Ghost free", () => {
    expect(characterPurchase("ghost").free).toBe(true);
    for (const item of characters.slice(1)) {
      expect(characterPurchase(item.id).free).toBe(false);
    }
  });
  it("denominates paid characters in GRAM", () => {
    for (const item of characters.slice(1)) {
      expect(characterPurchase(item.id).currency).toBe("GRAM");
    }
  });
  it("spans 3 to 5000 GRAM for paid characters", () => {
    const prices = characters.slice(1).map((item) => characterPurchase(item.id).price);
    expect(Math.min(...prices)).toBe(3);
    expect(Math.max(...prices)).toBe(5000);
  });
});
