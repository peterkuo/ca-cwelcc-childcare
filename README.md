# Canada $10/Day Childcare & CRA T778 2026 (`ca-cwelcc-childcare`)

100% offline, exact BigInt CAD-cent calculator for **2026 Canada CWELCC ($10/Day Early Learning & Child Care)** across 10 provinces (ON, QC, AB, BC, MB, SK, PE, NL, NB, NS) combined with the **CRA Form T778 (Line 21400) Child Care Expenses Deduction**, 2026 14%–33% federal tax brackets, CRA T4127 Basic Personal Amount (`$16,452`→`$14,829` phase-down), and the 16.5% Refundable Quebec Abatement (Line 44000). Available in Canadian English (`en`) and Canadian French (`fr`).

## Privacy & Local Storage

- **Opt-in storage only (`storage: "optIn"`)**: No income or childcare inputs are written to `localStorage` unless you explicitly enable local saving. Turning saving off clears all stored scenario keys immediately.
- **Privacy-first sharing (`share: "none"`)**: Sharing defaults to the clean app title and clean URL with zero personal income, province, child count, or `#` parameters unless you explicitly opt in.
- On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts anonymous online page visits under `/ca-cwelcc-childcare/` only (excluding URL parameters, fragments, and user inputs). Local previews and offline HTML files skip counting.

## Updates and Offline Use

Browser tabs check for a new release when opened online. Installed apps keep a separate copy; use **? → Check for updates and install** to upgrade. Press `Ctrl+S` / `⌘S` or **? → Download offline HTML** to save a standalone single-file copy that runs completely offline.

## Development & Verification

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author & License

Written by TaiOne. [MIT License](LICENSE) · [Law Spec](docs/LAW-SPEC.md) · [Handoff](docs/HANDOFF.md)
