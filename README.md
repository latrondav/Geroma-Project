# Geroma Logistics website

Website for **Geroma Logistics Limited**, a customs clearing and forwarding agent in Nakawa, Kampala.
Live at <https://geromalogistics.com>.

It is a fast static site with two free tools for importers:

- **HS code lookup** (`/hs-codes/`): search 5,915 tariff lines from the EAC Common External Tariff 2022 by code or description.
- **Import tax estimator** (`/tax-estimator/`): estimates import duty, VAT, withholding tax and levies for general goods and motor vehicles. It includes a search of 31,933 entries from the URA Motor Vehicle Value Guide.

## Stack

| Part | Choice | Why |
| --- | --- | --- |
| Framework | [Astro](https://astro.build) 7, static output | Plain HTML pages; JavaScript loads only on the two tool pages |
| Styling | One hand-written stylesheet (`src/styles/global.css`) | No Bootstrap or jQuery; uses a self-hosted Manrope font |
| Data | JSON files in `public/data/` | The tools search in the browser, so no server or database is needed |
| Hosting | GitHub Pages via GitHub Actions | Free, HTTPS, deploys on every push to `main` |

There is no backend. The contact form opens the visitor's email app, or WhatsApp once a number is configured, with the message pre-filled.

## Getting started

Requires Node.js 22.23 or newer (CI uses Node 24). Python 3 is needed only for the data export and link check scripts.

```bash
npm install
npm run dev        # http://localhost:4321
npm test           # tax formula regression tests + HS data tests
npm run build      # builds the site into dist/
npm run preview    # serves dist/ locally
python scripts/check_links.py /   # after a build: checks every internal link and asset exists
```

## Project layout

```
src/
  data/site.js          Business details, services, team, partners (edit content here)
  data/tax-config.js    Tax rates, fees and default exchange rate (edit rates here)
  lib/tax.js            Tax formulas (pure functions, unit tested)
  lib/hs.js             HS code search helpers
  pages/                One file per page; pages/blog/ for the blog
  content/blog/         Blog posts as Markdown (see _example-post.md)
  components/, layouts/ Header, footer, shared layout
  assets/               Photos and logo (optimised to WebP at build time)
public/data/            hs-codes.json, vehicles.json (generated, see below)
scripts/export_data.py  Regenerates public/data/ from the legacy SQLite database
scripts/check_links.py  Checks the built site for broken internal links
tests/                  node:test suites + fixtures from the old calculator
legacy/GeromaDb.sqlite3 Database from the old Django site, kept as the data source
```

## Common edits

**Contact details, team or services.** Edit `src/data/site.js`.

- Team photos go in `src/assets/team/`; reference them by file name.
- Leave `photo` empty to show the person's initials instead.
- Setting `whatsapp` (for example `"256701234567"`) adds WhatsApp buttons across the site.
- Social links appear only when filled in.

**Tax rates and fees.** Edit `src/data/tax-config.js`.

1. Change the rates and fees as needed.
2. Update `asOf`, which is shown on the site.
3. Run `npm test`.

The regression tests use the exchange rates and dates stored with each old calculation, so they keep passing after rate changes. A failure means the formulas themselves changed.

**Blog.**

1. Copy `src/content/blog/_example-post.md` to a new file name without the leading underscore.
2. Fill in the front matter, set `draft: false` and commit.

The "Blog" menu link appears automatically once a published post exists.

**Tariff or vehicle data.** The JSON in `public/data/` was exported from the old database by `python scripts/export_data.py`. The script cleans up the original spreadsheet import:

- Normalises codes that Excel had turned into dates.
- Drops repeated header rows.
- Repairs shifted columns.
- De-duplicates codes.
- Keeps compound rates, such as "25% or $200/MT whichever is higher", as text.

For a new tariff edition, either update the script to read the new spreadsheet, or produce JSON with the same `columns` and replace the files.

## Deployment (GitHub Pages)

The workflow `.github/workflows/deploy.yml` runs on every push to `main`: tests, build, link check, then deploy.

One-time setup:

1. In the repository on GitHub, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
2. Push to `main`. The site appears at `https://latrondav.github.io/Geroma-Project/`. The build sets the base path automatically.
3. **Custom domain:**
   1. In **Settings → Pages → Custom domain**, enter `geromalogistics.com` and save.
   2. At the domain registrar, remove the current forwarding/redirect to PythonAnywhere and add these DNS records:

      | Type | Name | Value |
      | --- | --- | --- |
      | A | `@` | `185.199.108.153` |
      | A | `@` | `185.199.109.153` |
      | A | `@` | `185.199.110.153` |
      | A | `@` | `185.199.111.153` |
      | CNAME | `www` | `latrondav.github.io` |

   3. After DNS propagates (minutes to a few hours), tick **Enforce HTTPS** in the Pages settings.
   4. Re-run the workflow (Actions → Deploy to GitHub Pages → Run workflow) so the build switches to the root path.

   **Email warning:** `info@geromalogistics.com` depends on the domain's MX records. Change only the A/CNAME records above. Do not delete MX or TXT records.

4. Once the new site is confirmed live on the domain, the PythonAnywhere web app can be switched off.

**Alternatives.** Cloudflare Pages or Netlify work the same way. Use build command `npm run build` and output folder `dist`; no environment variables are needed on a custom domain.

## What changed from the Django version (v1)

The original site (Django 4.2, SQLite, Bootstrap template) is preserved at git tag **`legacy-django`**.

**Removed:**

- Code left over from an earlier student association project: login and registration, profiles, orders, alumni cabinet, events and password reset.
- The tax calculation log table.
- Eight front-end vendor libraries.
- A contact form that could never save, because of a field name typo in the view.

**Kept:**

- All pages and their content.
- The HS code data and the motor vehicle value guide.
- The tax formulas, ported exactly. The tests replay all 56 calculations the old app had saved and must match VAT, withholding tax and total to the shilling.
  - Only 9 of those saved rows use valid HS codes, so only 9 exercise the duty-rate lookup.
  - The other 47 came from early development testing with invalid codes, so their duty rate is taken from the saved result.

**Added or improved:**

- Compound and missing rates now show a clear message instead of crashing the calculator.
- The exchange rate is editable.
- Pages are mobile-friendly, and images are optimised (the hero photo went from 2 MB to about 90–200 KB).
- Pages have proper SEO and social meta tags.
- The old URLs (`/aboutus/`, `/history/`, `/hscodesguide/`, `/requesttaxrate/`) redirect to the new pages.

## Content to confirm with Geroma before launch

These items were carried over from the old site and look incomplete or uncertain. They are marked `TODO(confirm)` in `src/data/site.js`.

**Contact and location:**

- **Phone numbers.** `+256 701 123654` and `+256 787 987456` look like template placeholders.
- **WhatsApp number, opening hours and social media links.** These are not set yet, so they are hidden on the site.
- **Map location.** The old map pointed at the Empire State Building. It now searches "Nakawa, Kampala"; replace it with the exact building pin.

**Company history and people:**

- **Founding year.** The history says 2005, but the Executive Director's bio says he joined in 2012. The "21+ years" figure on the homepage is calculated from 2005.
- **Team photos** for Otyama Francis, Otyama Rachel and Owachgiu Osbert are missing, so initials are shown. Honorifics were dropped because several were wrong.
- **Partners.** Only the COSCO logo survived; the other logos belonged to the old student site. Confirm COSCO and add any real partners.

**Tax estimator rules.** These have not been reviewed since October 2023:

- Exchange rate 3,754.27.
- VAT 18% on CIF plus duty.
- Withholding tax 6%.
- Infrastructure levy 1.5% (general goods only).
- Environmental levy of 50% of CIF on vehicles older than 8 years.
- Registration UGX 1,500,000, stamp duty UGX 15,000, form fees UGX 35,000.

**Tariff data gaps:**

- `1505.00.00` (wool grease) appears twice in the source data, at 10% and 0%. The site uses 10%, the first entry.
- 74 tariff lines have no rate in the source spreadsheet. They show "Rate not listed".
- 5,423 of the 31,933 vehicle guide entries (17%) use HS codes that are not in the 2022 tariff table: mostly `8701.20.90` and national sub-codes such as `8703.23.91`. For these vehicles, the estimator lists the tariff lines under the same heading and asks the user to choose; it does not guess a rate.

**Service descriptions** were lightly expanded into short bullet lists; please review the wording.

## Credits

Designed and built by [LARDevs](https://latrondav.github.io/lardfolio/).
