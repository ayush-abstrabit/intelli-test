import { afterEach, describe, expect, it, vi } from "vitest";

import { retry } from "../src/index.js";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("retry", () => {
  it("returns the result of a successful call", async () => {
    await expect(retry(async () => "done")).resolves.toBe("done");
  });

  it("uses exponentially growing delays with full jitter", async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const fn = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("first"))
      .mockRejectedValueOnce(new Error("second"))
      .mockResolvedValue("done");

    const result = retry(fn, { attempts: 3, baseMs: 100 });
    await vi.advanceTimersByTimeAsync(49);
    expect(fn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(fn).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(99);
    expect(fn).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);

    await expect(result).resolves.toBe("done");
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it("rejects an aborted backoff without another call", async () => {
    vi.useFakeTimers();
    const reason = new Error("cancelled");
    const controller = new AbortController();
    const fn = vi.fn().mockRejectedValue(new Error("failed"));

    const result = retry(fn, { baseMs: 100, signal: controller.signal });
    await vi.advanceTimersByTimeAsync(0);
    controller.abort(reason);

    await expect(result).rejects.toBe(reason);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("stops immediately when shouldRetry returns false", async () => {
    const error = new Error("permanent");
    const fn = vi.fn().mockRejectedValue(error);
    const shouldRetry = vi.fn().mockReturnValue(false);

    await expect(retry(fn, { shouldRetry })).rejects.toBe(error);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(shouldRetry).toHaveBeenCalledWith(error);
  });

  it("throws the last error after all attempts", async () => {
    vi.useFakeTimers();
    vi.spyOn(Math, "random").mockReturnValue(0);
    const lastError = new Error("last");
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new Error("first"))
      .mockRejectedValueOnce(lastError);

    const result = retry(fn, { attempts: 2 });
    const rejection = expect(result).rejects.toBe(lastError);
    await vi.runAllTimersAsync();

    await rejection;
  });
});
