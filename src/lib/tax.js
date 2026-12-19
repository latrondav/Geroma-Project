// Import tax estimate formulas, ported from the legacy Django views
// (calculategeneralgoodstaxes / calculatemotorvehicletaxes).
// Pure functions with no DOM access, so they can be unit tested with `node --test`.

/** Round to 2 decimal places using banker's rounding (matches Python Decimal.quantize). */
export function money(x) {
  const scaled = x * 100;
  const floor = Math.floor(scaled);
  const diff = scaled - floor;
  const EPS = 1e-7;
  let r;
  if (diff > 0.5 + EPS) r = floor + 1;
  else if (diff < 0.5 - EPS) r = floor;
  else r = floor % 2 === 0 ? floor : floor + 1;
  return r / 100;
}

/**
 * A duty rate is usable only when it is a plain number (e.g. 0.25 = 25%).
 * Compound rates such as "25% or $200/MT whichever is higher" are returned
 * as text and never computed.
 */
export function usableRate(rate) {
  return typeof rate === "number" && Number.isFinite(rate) && rate >= 0;
}

function convert(cif, currency, usdToUgx) {
  const exchangeRate = currency === "UGX" ? 1 : money(usdToUgx);
  return { exchangeRate, convertedCif: money(cif * exchangeRate) };
}

/**
 * @param {{cif:number, currency:"USD"|"UGX", dutyRate:number}} input
 * @param {typeof import("../data/tax-config.js").TAX_CONFIG} cfg
 */
export function generalGoods({ cif, currency, dutyRate }, cfg) {
  if (!(cif > 0)) throw new Error("CIF value must be greater than zero.");
  if (!usableRate(dutyRate)) throw new Error("This tariff line has no simple duty rate.");
  const { exchangeRate, convertedCif } = convert(cif, currency, cfg.usdToUgx);
  const importDuty = money(convertedCif * dutyRate);
  const vat = money((convertedCif + importDuty) * cfg.vatRate);
  const withholdingTax = money(convertedCif * cfg.withholdingTaxRate);
  const infrastructureLevy = money(convertedCif * cfg.infrastructureLevyRate);
  const lines = [
    ["Import duty", importDuty, `${pct(dutyRate)} of CIF`],
    ["VAT", vat, `${pct(cfg.vatRate)} of CIF + import duty`],
    ["Withholding tax", withholdingTax, `${pct(cfg.withholdingTaxRate)} of CIF`],
    ["Infrastructure levy", infrastructureLevy, `${pct(cfg.infrastructureLevyRate)} of CIF`],
  ];
  return { exchangeRate, convertedCif, lines, total: money(sum(lines)) };
}

/**
 * @param {{cif:number, currency:"USD"|"UGX", dutyRate:number, yearOfManufacture?:number|string, currentYear?:number}} input
 * @param {typeof import("../data/tax-config.js").TAX_CONFIG} cfg
 */
export function motorVehicle({ cif, currency, dutyRate, yearOfManufacture, currentYear }, cfg) {
  if (!(cif > 0)) throw new Error("CIF value must be greater than zero.");
  if (!usableRate(dutyRate)) throw new Error("This tariff line has no simple duty rate.");
  const mv = cfg.motorVehicle;
  const { exchangeRate, convertedCif } = convert(cif, currency, cfg.usdToUgx);
  const importDuty = money(convertedCif * dutyRate);
  const vat = money((convertedCif + importDuty) * cfg.vatRate);
  const withholdingTax = money(convertedCif * cfg.withholdingTaxRate);
  const year = parseInt(yearOfManufacture, 10);
  const age = Number.isFinite(year) ? (currentYear ?? new Date().getFullYear()) - year : null;
  const levyApplies = age !== null && age > mv.environmentalLevyAgeYears;
  const environmentalLevy = levyApplies ? money(convertedCif * mv.environmentalLevyRate) : 0;
  const lines = [
    ["Import duty", importDuty, `${pct(dutyRate)} of CIF`],
    ["VAT", vat, `${pct(cfg.vatRate)} of CIF + import duty`],
    ["Withholding tax", withholdingTax, `${pct(cfg.withholdingTaxRate)} of CIF`],
    [
      "Environmental levy",
      environmentalLevy,
      levyApplies
        ? `${pct(mv.environmentalLevyRate)} of CIF (vehicle over ${mv.environmentalLevyAgeYears} years old)`
        : `Not charged (vehicle ${mv.environmentalLevyAgeYears} years old or newer)`,
    ],
    ["Registration fees", money(mv.registrationFee), "Fixed fee"],
    ["Stamp duty", money(mv.stampDuty), "Fixed fee"],
    ["Form fees", money(mv.formFee), "Fixed fee"],
  ];
  return { exchangeRate, convertedCif, age, lines, total: money(sum(lines)) };
}

function sum(lines) {
  return lines.reduce((t, l) => t + l[1], 0);
}

export function pct(rate) {
  return `${+(rate * 100).toFixed(2)}%`;
}

/** Normalise user input like "81201220" or "8120 12 20" to "8120.12.20". */
export function normaliseHsCode(s) {
  const digits = String(s || "").replace(/\D/g, "");
  if (digits.length !== 8) return String(s || "").trim();
  return `${digits.slice(0, 4)}.${digits.slice(4, 6)}.${digits.slice(6)}`;
}
