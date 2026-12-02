# GRod Suite — Project Handout & Technical Reference

**Owner / Developer:** Gamal Salama (`Gamal.Salama86@Gmail.Com` · `+201289630938`)  
**Repository:** https://github.com/GamalSalam/GRod-Suite (`main` branch)  
**Architecture:** Pure static HTML/CSS/JS Progressive Web App (PWA) with offline-capable ECDSA (`P-256`) licensing (`shared/license.js`) and Cloudflare Worker support for protected calibration/torque calculations.

---

## 1. Suite Structure & Entry Points

| Module | File | Licensing | Purpose |
| :--- | :--- | :--- | :--- |
| **Home & Help Portal** | `index.html` | Public | App launcher, license activation/status UI (`#help`), company logo display, light/dark theme switcher (`grod.theme`). |
| **GRod** | `grod.html` | Licensed (`GLicense.require('grod')`) | Sucker rod string design, API RP 11L screening, deviated well drag/guides, **predictive wave-equation dynamometer cards**, and A4 PDF report export. |
| **GBTorque** | `gbtorque.html` | Licensed (`GLicense.require('gbtorque')`) | Pumping unit gearbox torque & counterbalance analysis from `.dat`/`.dyn` surface cards or Quick CBE inputs, plus printable PDF reports. |
| **RodBook** | `rodbook.html` | Always Free | Mobile-friendly rod pump reference guides & field calculators backed by `rodbook/data/*.json` and `rodbook/assets/images/`. |
| **Shared Assets** | `shared/`, `company-logos/`, `sw.js` | — | Shared CSS/licensing (`shared/`), per-client header logos (`company-logos/<PREFIX>-logo.png`/`.jpg`), and PWA offline cache (`sw.js`). |

---

## 2. GRod (`grod.html`) Technical Overview

### A. Design & API RP 11L Engine (`rp()`, `design()`, `exist()`)
- **Two workflows:**
  - **New Design**: Evaluates pump (`L`, `D`, `Pump fillage %`), tubing (`tub`, `thp`, `tac`), fluid (`G` / `grad` / `pip` / `H`), rod string (API rod numbers or up to 10 custom tapers with sinker bars), deviation survey, and pumping unit (`Conventional`, `Air balanced`, `Mark II`), plus an SPM sweep (`2–14 SPM`).
  - **Design Search**: Searches valid API rod strings, units, strokes, and SPMs against a target oil/fluid rate ranked by lowest brake HP (`Pb`), with inline editable rod quantities (`applyQty()`).
- **Dimensionless Calibration:** Calibration tables (`M1`, `M2`, `MS`, `mf`, `pw`, `prhp`, `clf`) are delivered inside the activated license pack (`GLicense.pack()` -> `applyPack()`). Users can switch to **Pure RP 11L** in Advanced settings.
- **Deviated Wells:** Selecting **Deviated Well** in **Well & report info** reveals the survey parser (`parseSV()`, minimum-curvature method), side-load/drag calculation (`dragCalc()`), and molded/wheeled guide interval recommendations (`gRuns()`, `slCard()`).

### B. Predictive Wave-Equation Dynamometer Engine (`waveDyno()`)
Implemented in pure JavaScript in `grod.html` to predict both the **Surface Card** and **Downhole Pump Card** from design inputs (without needing SciPy or measured surface cards):
1. **Static Profile (`exactStaticProfile()`):** Multi-taper Gibbs annular-shoulder buoyant equilibrium profile ($A_0 = A_1$, bottom pressure boundary $B(L) = -A_N \cdot p(L)$).
2. **Per-Taper Acoustic Properties:** Gibbs Eq. 2.7 coupling-inclusive wave speed $v_i = \frac{d_i}{2}\sqrt{\frac{\pi E g}{w_i}}$ ($E = 30.5\times 10^6\text{ psi}$, $g = 32.174\text{ ft/s}^2$) and nondimensional-to-dimensional damping conversion $c = \frac{\pi v_{\text{avg}} \lambda}{2 L}$ applied asymmetrically to upstroke (`du`) and downstroke (`dd`).
3. **Impedance-Conserving Spatial Mesh & Time Integrator:** Rod string is discretized into axial compliance-averaged spring cells $k_i = \left(\sum \frac{\Delta l}{EA}\right)^{-1}$ and mass nodes integrated via symmetric **Velocity Verlet** under an automatic CFL step ($\Delta t \le 0.38\,\min\sqrt{m_i/k_i}$), plus deviated-well Coulomb drag (`dragUp`, `dragDn`) and top half-cell inertia.
4. **Coordinate Sign Convention:** Downward-positive wave displacement $u = -y$ ($\partial u/\partial x = +F/EA$) and tension-positive axial force $F$ are enforced consistently across top kinematics (`crankProfile()` for Conventional, Air balanced, and Mark II) and bottom valve boundaries.
5. **Pump Fillage, Fluid Pound & Unanchored Tubing Stretch:**
   - **Tubing Anchor (`tac`)**: Unanchored tubing stretch $dL_t = F_o E_t u_l k_{sf}$ widens BDC load pickup ($dv_{\text{up}} = \max(dv,\, dL_t / 12)$), sloping the downhole pickup wall and softening BDC surface pickup peaks.
   - **Pump Fillage (`#pfill` / `DYNO_FILL`)**: Supports **Full pumpage (100% fillage)** and **Fluid pound (incomplete fillage, 25–99%)** with travel-gated reversal hysteresis (`st.armed`) and smooth void-compression unloading (`dvDn`). Net fluid-filled stroke is computed as $S_p = \max(0, S_g - dL_t)\cdot \text{fill}$.
6. **Outputs:** Interactive clockwise SVG loops (with `Wrf` / `Wrf+Fo` and `0` / `Fo` reference guides), `.csv` card export (`dlDynoCsv()`), and inclusion in the printable **Export PDF** engineering report.

### C. Theme & Report Info
- **Light / Dark Mode Toggle:** `#themeBtn` in the header syncs via `localStorage['grod.theme']` (matching `index.html`). Print styles (`@media print` and `chartPal(true)`) always force clean white-background output for PDF exports.
- **Well & Report Info:** `Well name`, `Analyst`, `Company`, `Well type`, and client company logo auto-loaded from `company-logos/<PREFIX>-logo.png`/`.jpg`.

---

## 3. GBTorque (`gbtorque.html`) & RodBook (`rodbook.html`) Notes
- **GBTorque (`v3.0.0`):** Parses `.dat` (9-, 10-, and 12-line NOLEN headers) and `.dyn` files, resets state cleanly per upload, isolates `<PREFIX>-units.json` per license key, executes gearbox torque & counterweight balancing via the Worker API, and exports print-palette PDF reports.
- **RodBook (`v1.1.0`):** Always unlocked; reference data lives in `rodbook/data/*.json` with calculators for overpull, TAC release (`Baker`, `Don-Nan`, `WFD`), capacities, and PIP.
- **Future Diagnostic Extension (GBTorque):** If adding a *diagnostic* Surface → Downhole Card feature to `gbtorque.html`, use a regularized frequency-domain Gibbs inversion (`propagate_freq_domain` with downward-positive `u = -(pos - mean)/12`, exact surface `F_exact[0]` offset, and low harmonic truncation ~10–15 harmonics) rather than parametric forward curve fitting so real downhole fault shapes (fluid pound, gas interference, leaking valves) are preserved.

---

## 4. Service Worker, Per-Client Assets & Deployment Checklist

1. **Per-Client Naming:** Given a license key `<PREFIX>-...` (uppercase prefix before the first `-`):
   - `company-logos/<PREFIX>-logo.png` (or `.jpg`)
   - `grod/data/<PREFIX>-units.json` and `grod/data/<PREFIX>-rod-data.json`
   - `gbtorque/data/<PREFIX>-units.json`
2. **Cache Busting:** Whenever modifying HTML/CSS/JS/JSON assets, increment `CACHE_VERSION` in `sw.js` (`grod-suite-v2.2.0`) so installed PWAs refresh cleanly.
3. **Local Testing:** Always serve over HTTP (`python -m http.server 8080` or `npx serve .`), not `file://`, because `fetch()`, `HEAD`, Web Crypto, and `sw.js` require an HTTP(S) origin.
