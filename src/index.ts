export interface RetryOptions {
  attempts?: number;
  baseMs?: number;
  signal?: AbortSignal;
  shouldRetry?: (error: unknown) => boolean;
}

const wait = (ms: number, signal?: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason);
    };

    signal?.addEventListener("abort", onAbort, { once: true });
  });

export async function retry<T>(
  fn: () => T | PromiseLike<T>,
  options: RetryOptions = {},
): Promise<T> {
  const {
    attempts = 3,
    baseMs = 100,
    signal,
    shouldRetry = () => true,
  } = options;

  if (!Number.isInteger(attempts) || attempts < 1) {
    throw new RangeError("attempts must be a positive integer");
  }
  if (!Number.isFinite(baseMs) || baseMs < 0) {
    throw new RangeError("baseMs must be a non-negative number");
  }

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    signal?.throwIfAborted();

    try {
      return await fn();
    } catch (error) {
      if (attempt === attempts || !shouldRetry(error)) {
        throw error;
      }

      signal?.throwIfAborted();
      const maximumDelay = baseMs * 2 ** (attempt - 1);
      await wait(Math.random() * maximumDelay, signal);
    }
  }

  throw new Error("unreachable");
}
