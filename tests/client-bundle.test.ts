import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

test("components never import values from lib/validators: it would send Zod to every phone", () => {
  const files = readdirSync("components", { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f));
  const bad = files.filter((f) => /import (?!type)[^;]*lib\/validators/.test(readFileSync(`components/${f}`, "utf8")));
  assert.deepEqual(bad, []);
});
