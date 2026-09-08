# Retry design

`attempts` is the maximum number of calls, including the initial call. A rejected
call is retryable while attempts remain and `shouldRetry(error)` returns `true`;
the default predicate retries every rejection. A non-retryable rejection and the
final failed attempt both propagate the rejection unchanged.

After failed attempt `attempt`, the retry waits for a random duration in the
full-jitter range from zero (inclusive) to `baseMs * 2 ** (attempt - 1)`
(exclusive). Randomness comes from `Math.random`, which keeps the helper small
and lets callers or tests substitute a deterministic source globally when needed.

Callers cancel with an `AbortSignal`. An already-aborted signal prevents the
next call, and aborting during a backoff clears its timer. In both cases the
returned promise rejects with `signal.reason`, so cancellation never invokes
`fn` again.
