# DFM Calibration Check &amp; Test Report

A quick, step-by-step web app for calibrating a Differential Flow Meter (DFM). Enter the
check-test readings from Annex C (Template of check test report) and it calculates the result
for you — no spreadsheet or manual math needed.

## How it works

Three steps:

1. **Test details** — date, vehicle type/model/registration, DFM model/serial number.
2. **Measurements** — actual fuel consumption per calibrated container (V<sub>m</sub>), fuel
   consumption per the DFM reading (V<sub>measured</sub>), fuel amount from the injectors reverse
   line (V<sub>inj.return</sub>), and the max permissible relative error from the DFM's own
   technical specification.
3. **Report** — calculates:
   - Relative error of fuel consumption measurement: `δ = (V_measured − V_m) / V_m × 100%`
   - Proportion of reverse flow in overall fuel consumption: `V_inj.return / V_m × 100%`
   - A pass/fail resume — "corresponds" / "does not correspond" to the technical specification,
     based on the max permissible error entered in Step 2.

The report step includes a comments field, customer/contractor sign-off fields, and a **Print
report** button for a hard copy/PDF record of the test.

## Running locally

```bash
npm install
npm run dev
```

## Building for deployment

```bash
npm run build
```

Outputs a static site to `dist/` — deploy it anywhere that serves static files (Vercel, Netlify,
GitHub Pages, S3, etc.).
