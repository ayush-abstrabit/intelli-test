import { describe, expect, it } from "vitest";

import { clamp } from "./clamp";

describe("clamp", () => {
  it("clamps a value to the maximum", () => {
    expect(clamp(5, 1, 3)).toBe(3);
  });
});
