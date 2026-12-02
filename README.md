# GRod Suite

**Sucker Rod Engineering Tools** — an offline-capable Progressive Web App (PWA) suite for sucker rod string design, pumping unit gearbox torque analysis, and field reference calculations.

Developed by **Gamal Salama**.

---

## Applications

| Tool | Entry Point | Access | Description |
| :--- | :--- | :--- | :--- |
| **GRod** | `grod.html` | Licensed | Sucker rod string design & loading analysis (API RP 11L, wave-equation calibrated) |
| **GBTorque** | `gbtorque.html` | Licensed | Pumping unit gearbox torque, dynamometer & counterbalance analysis (`v3.0.0`) |
| **RodBook** | `rodbook.html` | Free | Rod pump field handbook, equipment reference & field calculators (`v1.1.0`) |

The suite launcher and Help/Activation portal live in `index.html` (`v1.0.0`).

---

### 1. GRod (`grod.html`)
Sucker rod string evaluation and pumping unit screening based on API RP 11L, calibrated against wave-equation results (with a **Pure RP 11L** toggle in Advanced settings).

- **New Design**: Evaluates pump, tubing, fluid, rod string, sinker bars, and surface unit (Conventional, Air-balanced, or Mark II) inputs, with an SPM sweep chart and inline-editable rod quantities.
- **Predictive Dynamometer Cards**: Pure-JS tapered wave-equation simulation predicting clockwise **Surface** and **Downhole Pump** cards from unit kinematics, deviated drag, unanchored tubing stretch (`TAC`), and **Pump fillage (%)** (`Full pumpage` / `Fluid pound`), with CSV export.
- **Custom Rod Strings**: Supports up to 10 custom tapers with per-taper size, length, grade, and bare/guided type.
- **Deviated Wells**: Selecting **Deviated Well** in Well & Report Info reveals the minimum-curvature deviation survey parser for side-load/drag analysis and molded/wheeled rod-guide recommendations.
- **Design Search**: Searches API rod strings, pumping units, stroke lengths, and SPMs to achieve a target production rate, ranked by lowest required power.
- **Light / Dark Theme & Engineering PDF Report**: Includes a header light/dark toggle synced with Home (`index.html`) and exports a structured A4 PDF report (Well Name, Analyst, Company, company logo, predicted dyno cards, taper loading/stress tables, charts, and inputs summary).
- **Validation & Settings**: Includes an API Data Sheet 11L benchmark test and JSON import/export for custom unit and rod databases.

### 2. GBTorque (`gbtorque.html`)
Surface pumping unit gearbox load and kinematic analysis tool (`v3.0.0`).

- **Full Analysis**: Imports `.dat` and `.dyn` dynamometer card files (auto-detected), maps pumping unit geometry and stroke, and computes 360° gearbox torque, current vs. optimized gearbox loading, Cyclic Load Factor (CLF), polished-rod/motor power, interactive **Load vs. Position** and **Net Torque vs. Crank Angle** charts, and exact counterweight movement needed to balance the unit.
- **Quick CBE Estimator**: Estimates Effective Counterbalance Effect (CBE), equivalent moment, and counterweight movement using only PPRL, MPRL, unit size, and stroke length—no dynamometer file required.
- **Engineering PDF Report**: Exports a dedicated light-theme report for both **Full Analysis** (including high-DPI print-palette charts and the four-bar linkage diagram `gbtorque/assets/four-bar-linkage.png`) and **Quick CBE Estimator**.
- **Server-Side Calculations**: Torque and counterbalance equations execute via the configured Cloudflare Worker endpoint.

### 3. RodBook (`rodbook.html`)
Always-free mobile-friendly field handbook and calculator suite (`v1.1.0`).

- **Reference Guides** (JSON-driven from `rodbook/data/`): Sucker Rods (Norris D78 & N97), Tubing (2-7/8" & 3-1/2" N80 EUE 8RD), Surface Unit, Tubing Anchor Catcher (TAC), Seating Nipple, Fishing Tools, and Pump Setting Depth, with technical diagrams in `rodbook/assets/images/`.
- **Field Calculators**:
  - **Unseat DH Pump**: Max allowable overpull without rod damage.
  - **Unseat TAC**: Net force at the TAC and tension required for release.
  - **TAC Overpull**: Side-by-side pickup tension comparison using **Baker**, **Don-Nan**, and **WFD** methods.
  - **Field Calculators**: Tubing capacity, annulus capacity, pump displacement, and Pump Intake Pressure (PIP).

---

## Project Structure

```text
GRod-Suite-main/
├── README.md           # Suite overview & deployment guide
├── PROJECT-HANDOUT.md  # Technical handout (wave-equation dyno engine, architecture & notes)
├── index.html          # Suite home launcher, Help & License Activation view, theme toggle
├── grod.html           # GRod application
├── gbtorque.html       # GBTorque application
├── rodbook.html        # RodBook application
├── manifest.json       # Root PWA web app manifest
├── sw.js               # Service worker (network-first for pages/JSON, cache-first for assets)
├── shared/
│   ├── common.css      # Shared suite styles (light/dark themes, header, cards, lock screen)
│   └── license.js      # Offline/online ECDSA P-256 license verification module (GLicense)
├── company-logos/      # Shared client logos (<PREFIX>-logo.png / .jpg) shown across all pages
├── grod/
│   ├── assets/         # GRod icons & header image
│   └── data/           # GRod per-client & default rod/unit JSON files
├── gbtorque/
│   ├── assets/         # GBTorque icons, header logo & four-bar linkage diagram
│   └── data/           # GBTorque per-client & default unit JSON files
└── rodbook/
    ├── assets/         # RodBook icon & technical reference diagrams (images/)
    └── data/           # RodBook JSON reference datasets
```

---

## Licensing & Per-Client Data

- **Activation**: Open **Help & Activation** (`index.html#help`) to activate a license key. A single key unlocks all tools covered by that license; **RodBook** is always free.
- **Offline Verification**: `shared/license.js` (`GLicense`) verifies `ES256` (ECDSA P-256) tokens locally via Web Crypto so activated tools work offline (with periodic background refresh when online and a 30-day offline check window). GBTorque also uses the license key when calling its calculation worker.
- **Per-Client Overrides**: License keys with a prefix before the first hyphen (e.g., `CLIENT-...`) automatically look up client-specific files when served over HTTP/HTTPS:
  - **All Pages**: `company-logos/<PREFIX>-logo.png` (or `.jpg`) is displayed in the header when available (and hidden when no prefix or matching logo exists).
  - **GRod**: `grod/data/<PREFIX>-units.json` and `grod/data/<PREFIX>-rod-data.json` (falling back to `grod/data/data.json` / built-in defaults).
  - **GBTorque**: `gbtorque/data/<PREFIX>-units.json` (isolated from default units; falling back to `gbtorque/data/units_pro.json`).

---

## Running Locally

This project is pure static HTML, CSS, and JavaScript with no build step. Because the tools use `fetch()` for JSON data, `HEAD` checks, Web Crypto, and a Service Worker (`sw.js`), serve the root directory over HTTP/HTTPS rather than opening HTML files via `file://`:

```bash
# Example using Python
python -m http.server 8080

# Or using Node.js
npx serve .
```

Then open `http://localhost:8080/` in your browser.

---

## Deployment Notes

- Host the repository root on any static web host (e.g., GitHub Pages, Cloudflare Pages, Netlify).
- When updating pages, scripts, or cached JSON/image assets, bump `CACHE_VERSION` in `sw.js` so installed PWAs pick up the latest files.

---

## Contact & Support

- **Developer**: Gamal Salama
- **Email**: Gamal.Salama86@Gmail.Com
- **WhatsApp**: +201289630938
