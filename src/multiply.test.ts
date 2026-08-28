import { describe, expect, it } from "vitest";
import { multiply } from "./multiply";

describe("multiply", () => {
  it("returns the product of two numbers", () => {
    expect(multiply(3, 4)).toBe(12);
  });
});
