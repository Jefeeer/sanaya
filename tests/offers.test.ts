import assert from "node:assert/strict";
import test from "node:test";
import { CATEGORIES, SETS, findOffer, parseCartLines, priceLine, resolveCart, suggestTier } from "../lib/offers.ts";

const offer = (id: string) => findOffer(id)!.offer;

test("prices: fixed, per guest, tiers and Garnet's extra guests", () => {
  assert.equal(priceLine(offer("opal"), undefined, 120).amount, 70_000);
  assert.deepEqual(priceLine(offer("spinel"), undefined, 100), { amount: 119_900, detail: "100 guests × ₱1,199" });
  assert.equal(priceLine(offer("spinel"), undefined, null).amount, 0, "no guest count yet");
  assert.equal(priceLine(offer("garnet"), 100, 100).amount, 435_000);
  assert.equal(priceLine(offer("garnet"), 150, 180).amount, 469_000 + 30 * 1_400);
  assert.equal(priceLine(offer("garnet"), 150, 180).detail, "150 guests + 30 extra guests × ₱1,400");
  assert.equal(priceLine(offer("coffee-premium"), 200, 90).amount, 33_000);
  assert.equal(priceLine(offer("bar-deluxe"), 100, 100).amount, 110_000);
});

test("tiers: unknown tier falls back to the one that fits the guest count", () => {
  const coffee = offer("coffee-classic");
  assert.equal(priceLine(coffee, 999, 130).qty, 150);
  assert.equal(priceLine(coffee, undefined, 900).qty, 500, "biggest tier when guests exceed every tier");
  const garnet = offer("garnet").price;
  assert.ok(garnet.type === "tiers");
  assert.equal(suggestTier(garnet, null), 70);
  assert.equal(suggestTier(garnet, 95), 100);
});

test("cart: one per category, add-ons stack, junk is dropped, total adds up", () => {
  const { items, total } = resolveCart(
    [
      { id: "opal" },
      { id: "garnet", qty: 100 }, // replaces Opal
      { id: "amethyst" },
      { id: "memoir-reels" },
      { id: "memoir-reels" }, // duplicate
      { id: "memoir-standee" },
      { id: "not-a-thing" },
      { id: "bar-classic", qty: 7 }, // bad tier → fits 100 guests
    ],
    100,
  );
  assert.deepEqual(
    items.map((i) => i.id),
    ["amethyst", "garnet", "memoir-reels", "memoir-standee", "bar-classic"],
  );
  assert.equal(total, 435_000 + 134_900 + 15_000 + 8_000 + 35_000);
});

test("cart JSON from the browser is parsed defensively", () => {
  assert.deepEqual(parseCartLines('[{"id":"opal"},{"id":"garnet","qty":100},{"id":5},null,{"id":"bar-classic","qty":"50"}]'), [
    { id: "opal" },
    { id: "garnet", qty: 100 },
    { id: "bar-classic" },
  ]);
  assert.deepEqual(parseCartLines("not json"), []);
  assert.deepEqual(parseCartLines('{"id":"opal"}'), []);
  assert.deepEqual(parseCartLines(""), []);
});

test("Event Builder preferences: priced in the quote, one per category, kept in the cart", () => {
  assert.deepEqual(priceLine(offer("style-garden"), undefined, 100), { amount: 0, detail: "Priced in your quote" });
  assert.equal(priceLine(offer("chairs-tiffany"), undefined, 100).detail, "Included with Sanaya catering");
  const { items, total } = resolveCart([{ id: "style-garden" }, { id: "style-modern" }, { id: "chairs-ghost" }, { id: "motif-sage" }, { id: "opal" }], 100);
  assert.deepEqual(
    items.map((i) => i.id),
    ["opal", "style-modern", "chairs-ghost", "motif-sage"],
  );
  assert.equal(total, 70_000);
});

test("ready-made sets: every id exists, one per category, and the total is the sum of its parts", () => {
  for (const set of SETS) assert.equal(resolveCart(set.ids.map((id) => ({ id })), 100).items.length, set.ids.length, set.id);
  const simple = resolveCart(SETS[0].ids.map((id) => ({ id })), 100);
  assert.equal(simple.total, 119_900 + 70_000);
});

test("sample suppliers never add an invented price", () => {
  for (const c of CATEGORIES.filter((c) => c.sample)) for (const o of c.offers) assert.equal(o.price.type, "quote", o.id);
});
