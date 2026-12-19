/** Prefix an internal path with the deploy base (e.g. "/Geroma-Project/" on github.io). */
export function url(path = "/") {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export const telHref = (phone) => `tel:${phone.replace(/[^\d+]/g, "")}`;
export const waHref = (number, text = "") =>
  `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
