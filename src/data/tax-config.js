/**
 * Tax rules used by the Tax Estimator (src/lib/tax.js).
 *
 * These values were carried over unchanged from the original Django calculator
 * (GeromaApp/views.py at tag `legacy-django`, last used October 2023).
 * They MUST be confirmed with Geroma before being relied on: Uganda's
 * budget changes rates and fees every financial year (1 July).
 *
 * To update: change the numbers here, update `asOf`, run `npm test`, redeploy.
 */
export const TAX_CONFIG = {
  /** Month the figures below were last confirmed (shown on the site). */
  asOf: "October 2023",

  /** Default USD → UGX exchange rate. Users can override it on the page. */
  usdToUgx: 3754.27,

  /** Applied to (CIF + import duty). */
  vatRate: 0.18,
  /** Applied to CIF. */
  withholdingTaxRate: 0.06,
  /** General goods only, applied to CIF. */
  infrastructureLevyRate: 0.015,

  motorVehicle: {
    /** Vehicles older than this many years pay the environmental levy. */
    environmentalLevyAgeYears: 8,
    /** Applied to CIF. */
    environmentalLevyRate: 0.5,
    registrationFee: 1_500_000,
    stampDuty: 15_000,
    formFee: 35_000,
  },
};
