// Shared helpers for the HS code dataset (public/data/hs-codes.json).
// Item shape: [code, description, unit, rate|null, rateText, context]

export async function loadHsCodes(dataUrl) {
  const res = await fetch(dataUrl);
  if (!res.ok) throw new Error(`Could not load tariff data (${res.status})`);
  const json = await res.json();
  return json.items.map(([code, description, unit, rate, rateText, context]) => ({
    code, description, unit, rate, rateText, context,
    digits: code.replace(/\D/g, ""),
    hay: words(`${description} ${context}`),
    descLc: words(description),
  }));
}

/** Lower-case, punctuation-free text with a leading space, for whole-word prefix matching. */
const words = (s) => ` ${s.toLowerCase().replace(/[^a-z0-9%]+/g, " ")}`;

export function searchHs(items, query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  if (/^[\d.\s-]+$/.test(q)) {
    const d = q.replace(/\D/g, "");
    return d ? items.filter((i) => i.digits.startsWith(d)) : [];
  }
  // " rice" matches "rice" and "riced" but not "liquorice".
  const tokens = words(q).split(" ").filter(Boolean).map((t) => ` ${t}`);
  const primary = [];
  const secondary = [];
  for (const i of items) {
    if (!tokens.every((t) => i.hay.includes(t))) continue;
    (tokens.every((t) => i.descLc.includes(t)) ? primary : secondary).push(i);
  }
  return primary.concat(secondary);
}

export function rateLabel(item) {
  if (typeof item.rate === "number") return item.rate === 0 ? "Free (0%)" : `${+(item.rate * 100).toFixed(2)}%`;
  return item.rateText && item.rateText !== "?" ? item.rateText : "Rate not listed";
}

export function rateClass(item) {
  if (typeof item.rate !== "number") return "text";
  if (item.rate === 0) return "free";
  return item.rate >= 0.35 ? "high" : "";
}

const UNITS = { kg: "kilograms", u: "units", "2u": "pairs", l: "litres", m: "metres", "m²": "square metres", "m³": "cubic metres", gm: "grams", carat: "carats" };
export const unitLabel = (u) => UNITS[u] ?? u;

export const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
