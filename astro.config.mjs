import { defineConfig } from "astro/config";

// SITE and BASE_PATH are set by the GitHub Pages workflow (actions/configure-pages).
// Locally and on the custom domain the site is served from "/".
const base = process.env.BASE_PATH || "/";
const prefix = base.replace(/\/$/, "");

export default defineConfig({
  site: process.env.SITE || "https://geromalogistics.com",
  base,
  trailingSlash: "always",
  build: { format: "directory" },
  // Old Django URLs, kept so existing links and search results still work.
  // (Astro does not add `base` to redirect targets, so it is added here.)
  redirects: {
    "/aboutus": `${prefix}/about/`,
    "/history": `${prefix}/about/#history`,
    "/hscodesguide": `${prefix}/hs-codes/`,
    "/requesttaxrate": `${prefix}/tax-estimator/`,
  },
});
