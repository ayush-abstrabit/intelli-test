import { describe, expect, it } from "vitest";
import { clamp } from "./clamp";

describe("clamp", () => {
  it("returns the max when value exceeds it", () => {
    expect(clamp(5, 1, 3)).toBe(3);
  });

  it("returns the min when value is below it", () => {
    expect(clamp(-1, 1, 3)).toBe(1);
  });

  it("returns the value when within bounds", () => {
    expect(clamp(2, 1, 3)).toBe(2);
  });
});
