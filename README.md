# intelli-test

A small TypeScript retry helper with exponential backoff and full jitter.

```ts
import { retry } from "intelli-test";

const response = await retry(() => fetch("https://example.com/data"), {
  attempts: 4,
  baseMs: 200,
  signal: controller.signal,
  shouldRetry: (error) => error instanceof TypeError,
});
```
