import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { defaultContent } from "../content/site.ts";
import { CATEGORIES } from "../lib/offers.ts";

test("every photo and video the site points to is in public/", () => {
  const paths = JSON.stringify([defaultContent, CATEGORIES]).match(/"\/(?:images|videos)\/[^"]+"/g)!.map((p) => JSON.parse(p) as string);
  assert.ok(paths.length > 20);
  for (const p of paths) assert.ok(existsSync(`public${p}`), p);
});
