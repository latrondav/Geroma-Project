import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { generalGoods, motorVehicle, money, normaliseHsCode } from "../src/lib/tax.js";
import { TAX_CONFIG } from "../src/data/tax-config.js";

const fixtures = JSON.parse(readFileSync(new URL("./fixtures/tax-calculations.json", import.meta.url), "utf8"));
const hs = JSON.parse(readFileSync(new URL("../public/data/hs-codes.json", import.meta.url), "utf8")).items;
const rateByCode = new Map(hs.map((r) => [r[0], r[3]]));

const close = (a, b, label) => assert.ok(Math.abs(a - b) <= 0.011, `${label}: got ${a}, expected ${b}`);

test("banker's rounding matches Python Decimal.quantize", () => {
  assert.equal(money(1.005), 1); // float 1.00499999...
  assert.equal(money(0.125), 0.12);
  assert.equal(money(0.135), 0.14);
  assert.equal(money(3754.27), 3754.27);
});

test("HS code normalisation", () => {
  assert.equal(normaliseHsCode("81201220"), "8120.12.20");
  assert.equal(normaliseHsCode("8703.23.90"), "8703.23.90");
  assert.equal(normaliseHsCode(" 8703 23 90 "), "8703.23.90");
});

test("legacy Django calculations are reproduced (regression fixtures)", () => {
  let checked = 0;
  let lookedUp = 0;
  for (const f of fixtures) {
    // Rows from early development used invalid HS codes; for those, take the rate the old app applied.
    let dutyRate = rateByCode.get(f.hscode);
    if (typeof dutyRate !== "number") dutyRate = Math.round((Number(f.import_duty) / Number(f.converted_cif)) * 1e4) / 1e4;
    else lookedUp++;
    const cfg = { ...TAX_CONFIG, usdToUgx: Number(f.exchange_rate) === 1 ? TAX_CONFIG.usdToUgx : Number(f.exchange_rate) };
    // The old app stored CIF rounded to 2 dp; recover the typed value from converted_cif.
    const er = Number(f.exchange_rate);
    const cif = f.converted_cif != null && er > 0 ? Number(f.converted_cif) / er : Number(f.cif);
    const base = { cif, currency: f.currency, dutyRate };
    const r =
      f.category === "Motor Vehicle"
        ? motorVehicle({ ...base, yearOfManufacture: f.year_of_manufacture, currentYear: new Date(f.calculated_at).getFullYear() }, cfg)
        : generalGoods(base, cfg);
    const line = (name) => r.lines.find((l) => l[0] === name)[1];
    const id = `fixture #${f.id} (${f.category} ${f.hscode})`;
    close(r.convertedCif, Number(f.converted_cif ?? f.cif), `${id} converted CIF`);
    close(line("Import duty"), Number(f.import_duty), `${id} import duty`);
    close(line("VAT"), Number(f.vat), `${id} VAT`);
    close(line("Withholding tax"), Number(f.withholding_tax), `${id} WHT`);
    close(r.total, Number(f.total_tax), `${id} total`);
    checked++;
  }
  assert.equal(checked, fixtures.length);
  assert.ok(lookedUp >= 9, "duty rates should come from the tariff data where the code is valid");
  console.log(`checked ${checked} legacy calculations (${lookedUp} with tariff lookup)`);
});

test("compound or missing rates are refused, not guessed", () => {
  assert.throws(() => generalGoods({ cif: 100, currency: "USD", dutyRate: null }, TAX_CONFIG));
  assert.throws(() => generalGoods({ cif: 0, currency: "USD", dutyRate: 0.25 }, TAX_CONFIG));
});

test("environmental levy only for vehicles older than the threshold", () => {
  const base = { cif: 10000, currency: "USD", dutyRate: 0.25, currentYear: 2026 };
  const lvl = (yom) => motorVehicle({ ...base, yearOfManufacture: yom }, TAX_CONFIG).lines.find((l) => l[0] === "Environmental levy")[1];
  assert.equal(lvl(2018), 0); // 8 years: not charged
  assert.ok(lvl(2017) > 0); // 9 years: charged
});
