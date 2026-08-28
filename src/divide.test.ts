import { describe, expect, it } from "vitest";
import { divide } from "./divide";

describe("divide", () => {
  it("returns the quotient", () => {
    expect(divide(10, 2)).toBe(5);
  });

  it("throws on division by zero", () => {
    expect(() => divide(1, 0)).toThrow();
  });
});
