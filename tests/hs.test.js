import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { searchHs, rateLabel } from "../src/lib/hs.js";

const raw = JSON.parse(readFileSync(new URL("../public/data/hs-codes.json", import.meta.url), "utf8"));
const items = raw.items.map(([code, description, unit, rate, rateText, context]) => {
  const words = (s) => ` ${s.toLowerCase().replace(/[^a-z0-9%]+/g, " ")}`;
  return { code, description, unit, rate, rateText, context, digits: code.replace(/\D/g, ""), hay: words(`${description} ${context}`), descLc: words(description) };
});

test("tariff data is clean", () => {
  assert.ok(items.length > 5000);
  assert.equal(new Set(items.map((i) => i.code)).size, items.length, "codes are unique");
  for (const i of items) assert.match(i.code, /^\d{4}\.\d{2}\.\d{2}$/);
});

test("word search matches whole-word prefixes only", () => {
  const r = searchHs(items, "rice");
  assert.ok(r.some((i) => i.code === "1006.30.00"));
  assert.ok(!r.some((i) => /liquorice|dentifrice/i.test(i.description)));
});

test("code search by prefix, with or without dots", () => {
  assert.deepEqual(searchHs(items, "8703.23").map((i) => i.code), searchHs(items, "870323").map((i) => i.code));
  assert.ok(searchHs(items, "8703").every((i) => i.code.startsWith("8703")));
});

test("rate labels", () => {
  assert.equal(rateLabel({ rate: 0.25 }), "25%");
  assert.equal(rateLabel({ rate: 0 }), "Free (0%)");
  assert.equal(rateLabel({ rate: null, rateText: "?" }), "Rate not listed");
});
