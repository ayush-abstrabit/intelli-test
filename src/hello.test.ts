import { test } from "node:test";
import assert from "node:assert/strict";
import { hello } from "./hello.ts";

test("hello returns a greeting", () => {
  assert.equal(hello("world"), "Hello, world!");
});
