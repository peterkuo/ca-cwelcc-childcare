# LAW-SPEC — `ca-cwelcc-childcare` (`Canada (Federal & 10 Provinces)` `2026`)

> **Truth-First Constitution (`R274` proposed)**:
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `ca-cwelcc-childcare`
- **Primary Model / Region**: `M14 (Childcare & Family Subsidy + Tax Deduction)` · `CA` (`timeZone`: `America/Toronto`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
- **R0 Status**: `R0-VERIFIED`（Codex Session: `01a2c70a-3a8b-7980-808c-0f6313c7b6c1` · Checked At: `2026-12-30`）

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Canada Revenue Agency (CRA) — Canadian Income Tax Rates for Individuals (2026 Federal Brackets & 14.0% Lowest Rate) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.canada.ca/en/revenue-agency/services/tax/individuals/frequently-asked-questions-individuals/canadian-income-tax-rates-individuals-current-previous-years.html` |
| S2 | Canada Revenue Agency (CRA) — T4127 Payroll Deductions Formulas (2026 Federal Basic Personal Amount `$16,452` phasing down linearly over `$181,440–$258,482` to `$14,829`) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4127-payroll-deductions-formulas.html` |
| S3 | Canada Revenue Agency (CRA) — Line 21400 Child Care Expenses, Form T778 & Income Tax Folio S1-F3-C1 ¶1.31 (*ITA* s. 63; separation exception: lived together during year, separated >=90 days, still separated on Dec 31, and reconciled within 60 days after year-end) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.canada.ca/en/revenue-agency/services/tax/technical-information/income-tax/income-tax-folios-index/series-1-individuals/folio-3-family-unit-issues/income-tax-folio-s1-f3-c1-child-care-expense-deduction.html` |
| S4 | Canada Revenue Agency (CRA) — Line 44000 Refundable Quebec Abatement (16.5% Basic Federal Tax Line 42900 Reduction) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/line-44000-refundable-quebec-abatement.html` |
| S5 | Employment and Social Development Canada (ESDC) — Toward $10-a-Day: Early Learning and Child Care Agreements | `2021-07-01` – `2031-03-31` | `in-force` | `https://www.canada.ca/en/employment-social-development/campaigns/child-care.html` |
| S6 | Government of Ontario — CWELCC System ($22/day Cap, Preserving Lower Existing Fees) | `2025-01-01` – `2027-06-30` | `in-force` | `https://www.ontario.ca/page/canada-ontario-early-years-and-child-care-agreement` |
| S7 | Gouvernement du Québec & Revenu Québec — Reduced Contribution ($9.65/day for 2026) & Provincial Childcare Credit Exclusion | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.quebec.ca/en/family-and-support-for-individuals/childhood/childcare-daycare-services/reduced-contribution` |
| S8 | Government of Alberta — Child Care Affordability Grant ($326.25/mo >=100 hrs/mo; $230.00/mo 50–99 hrs/mo; Extended through 2028-03-31) | `2025-04-01` – `2028-03-31` | `in-force` | `https://www.alberta.ca/child-care-affordability-grant` |
| S9 | Government of British Columbia — CCFRI 2026–27 Funding Guidelines & $10-a-Day ChildCareBC Centres (Age Cutoffs `<36m` / `3y–K` / `K`; Part-Time Pro-Rata) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www2.gov.bc.ca/assets/gov/family-and-social-supports/child-care/childcarebc-programs/ccfri_funding_guidelines.pdf` |
| S10 | Government of Saskatchewan — Regulated Child Care ($217.50/mo >=10 days/mo, $10/day <10 days/mo; Extended through 2031-03-31) | `2026-01-01` – `2031-03-31` | `in-force` | `https://www.saskatchewan.ca/residents/family-and-social-support/child-care/child-care-in-saskatchewan` |
| S11 | Government of New Brunswick — Designated Early Learning Centres Parent Fee Grid (Dual-Window: `$21/$18` Major Cities Jan–Apr 2026 → `$19/$16` Province-Wide from 2026-05-01) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www2.gnb.ca/content/gnb/en/departments/education/elcc/content/parent_portal.html` |
| S12 | Government of Nova Scotia (EECD) — Child Care Fee Reductions (`$23.00/day` Infant `<18m`; `$18.25/day` Toddler/Preschool `18m–5y`) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.ednet.ns.ca/earlyyears/families/childcarefeereduction.shtml` |
| S13 | Government of Manitoba — Early Learning and Child Care ($10/day Funded Licensed Spaces, including eligible full-day school-age) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.gov.mb.ca/education/childcare/families/index.html` |
| S14 | Government of Prince Edward Island — Early Years Centres ($10/day Regulated Child Care) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.princeedwardisland.ca/en/information/education-and-early-years/early-years-centres` |
| S15 | Government of Newfoundland & Labrador — Child Care Services ($10/day Operating Grant Program, including eligible full-day school-age) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.gov.nl.ca/education/family/childcare/` |
| S16 | Government of Canada & Ontario — CWELCC Bilateral Agreements & 4-Year Extension (Maintains $22/day Cap through 2027-06-30; Funding through 2031-03-31) | `2027-03-31` – `2031-03-31` | `enacted-future`（**禁止提前套用於現行年度**；現行 2026 年度仍適用 S6 之 $22/day 上限） | `https://www.canada.ca/en/early-learning-child-care-agreement/agreements-provinces-territories.html` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

#### A. 2026 Provincial CWELCC / Subsidized Parent Fee Schedule (Participating Licensed Care)

| Province | Code | 2026 In-Force Parent Fee Rule (`programType = cwelcc`) | Provincial Age Cutoffs & Annualization Notes |
|---|---|---|---|
| **Ontario** | `ON` | Hard cap **$22.00 / day** (`min(marketDailyFee, 22.00)`, preserving existing lower fees) | Under age 6 only; avg ~$19/day; cap maintained through at least `2027-06-30`. |
| **Quebec** | `QC` | Flat reduced contribution **$9.65 / day** (`9.65 * careDaysPerMonth`) | Indexed `2026-01-01` (up from $9.35 in 2025). Ineligible for Quebec provincial refundable credit; deductible on federal T778. |
| **Alberta** | `AB` | Official flat monthly fee (NOT capped by `min(market, flat)`): **$326.25 / month** full-time (`careDaysPerMonth >= 12`, proxy for >=100 hrs/mo); **$230.00 / month** part-time (`6..11` days/mo, proxy for 50–99 hrs/mo); `< 6` days/mo pays market rate | Children up to Kindergarten in licensed daycares/day homes (independent preschools out of scope). |
| **British Columbia** | `BC` | **Standard CCFRI (Group Full-Day)**: Monthly market fee reduced by up to **$900/mo** (`infant`, **Under 36 months**), **$545/mo** (`preschool`, **3 years to Kindergarten**), or **$320/mo** (`kindergarten`), subject to **$200.00/mo floor**. For **part-time (`careDaysPerMonth < 20`)**, both the CCFRI reduction and `$200` floor are **pro-rated by `careDaysPerMonth / 20`**.<br>**$10-a-Day Site (`bc_10_day`)**: `min(200.00, 10.00 * careDaysPerMonth)`. | Age cutoff for `$900` vs `$545` is **36 months** (UI dynamically relabels age buttons when BC is selected). BC school-age CCFRI is out of scope. |
| **Manitoba** | `MB` | Flat **$10.00 / day** (`min(marketDailyFee, 10.00)`) | Covers funded licensed spaces for infant, toddler, preschool, **and eligible full-day school-age care**. |
| **Saskatchewan** | `SK` | Official flat **$217.50 / month** when **`careDaysPerMonth >= 10`** (NOT overwritten by `min(market, flat)`); **$10.00 / day** when `careDaysPerMonth < 10` | Regulated CWELCC spaces under age 6; extended through `2031-03-31`. |
| **Prince Edward Island** | `PE` | Flat **$10.00 / day** (`min(marketDailyFee, 10.00)`) | Participating regulated early years centres (under age 6). |
| **Newfoundland & Labrador** | `NL` | Flat **$10.00 / day** (`min(marketDailyFee, 10.00)`) | Participating licensed operators for preschool **and eligible full-day school-age care**. |
| **New Brunswick** | `NB` | **Dual Date-Versioned Designated Grid**:<br>• `2026-01-01..2026-04-30` (`ca-cwelcc-2026-p1`): Major cities `$21.00/day` (`infant`, `<24m`) / `$18.00/day` (`preschool`/`kindergarten`); rest of province `$19/$16`.<br>• `2026-05-01..2026-12-31` (`ca-cwelcc-2026-p2`): Province-wide `$19.00/day` / `$16.00/day`. | Single-period output shows **constant-rate annualized** cost under the selected schedule. For full 2026 calendar-year split (4 mo P1 + 8 mo P2), a 21d/mo major-city infant pays `4 × $441 + 8 × $399 = $4,956.00/yr` (shown in NB insight note). |
| **Nova Scotia** | `NS` | Official **daily flat fee reduction**: **`$23.00 / day`** (`infant`, **Under 18 months**) or **`$18.25 / day`** (`preschool`/`kindergarten`, **18 months to 5 years**); parent pays `max(0, marketDailyFee - nsDailyReduction)` | Age cutoff for `$23.00` vs `$18.25` is **18 months** (UI dynamically relabels age buttons when NS is selected). |

#### B. 2026 CRA Form T778 (Line 21400) Child Care Expenses Deduction Limits (*ITA* s. 63 & Folio S1-F3-C1)

| Child Category (at Dec 31, 2026) | Annual Per-Child Limit | Weekly Limit (Part C Higher-Income Spouse Exception & Boarding/Camp) |
|---|---|---|
| Under 7 years of age (`infant`, `preschool`, `kindergarten`, non-DTC) | **$8,000.00** | **$200.00 / week** |
| Aged 7 to 16 (`school_age`, non-DTC) — *also includes age 16+ infirm non-DTC child* | **$5,000.00** | **$125.00 / week** |
| Eligible for Disability Tax Credit (DTC, Form T2201, any age) | **$11,000.00** | **$275.00 / week** |

- **Earned Income Cap**: `roundHalfUp((2 * earnedIncome) / 3)` (separate from `taxableIncome`).
- **Claiming Spouse & Separation Rule (Folio S1-F3-C1 ¶1.31)**: In two-parent households, the lower-net-income spouse must claim Line 21400 unless an *ITA* s. 63(2) exception applies: full-time school (Part C weekly limits), part-time school (Part D monthly limits — out of scope), physical/mental infirmity or hospital/prison confinement >= 2 weeks, OR the higher-income spouse qualifies under the breakdown separation exception when the spouses lived together during the year **AND** were separated for **>= 90 days** due to relationship breakdown **AND** were still separated on Dec 31 **AND reconciled within 60 days after year-end**.

#### C. 2026 CRA Federal Tax Brackets, Dynamic BPA Phase-Down (T4127) & Quebec Abatement

| 2026 Taxable Income Bracket (CAD) | Marginal Federal Rate | Effective Federal Rate in Quebec (`× 0.835`) |
|---|---|---|
| `$0.00` to `$58,523.00` | **14.0%** | **11.6900%** |
| Over `$58,523.00` up to `$117,045.00` | **20.5%** | **17.1175%** |
| Over `$117,045.00` up to `$181,440.00` | **26.0%** | **21.7100%** |
| Over `$181,440.00` up to `$258,482.00` | **29.0%** | **24.2150%** |
| Over `$258,482.00` | **33.0%** | **27.5550%** |

- **2026 Federal Basic Personal Amount (BPA) High-Income Phase-Down (CRA T4127)**:
  - `taxableIncome <= $181,440.00`: **`$16,452.00`** (`$2,303.28` credit at 14.0%).
  - `$181,440.00 < taxableIncome < $258,482.00`: Linear phase-down from `$16,452.00` to `$14,829.00` (`diff = $1,623.00` over `$77,042.00` span): `bpa(Y) = $16,452.00 - roundHalfUp((Y - $181,440.00) × $1,623.00 / $77,042.00)`.
  - `taxableIncome >= $258,482.00`: **`$14,829.00`** (`$2,076.06` credit at 14.0%).
  - **Estimation Assumption (`netIncome = taxableIncome`)**: Under *ITA* s. 118(1.1), the BPA phase-down is based on **Net Income (Line 23600)** rather than Taxable Income (Line 26000). This calculator models the phase-down assuming **`netIncome = taxableIncome`**; taxpayers whose Line 23600 net income differs from Line 26000 taxable income (e.g., due to capital-loss carryforwards, security-options deductions, or northern residents deductions) may see a slightly different BPA phase-down.

---

### 3.2 Formula, Calculation Order & Statutory Rounding

All arithmetic is executed in **exact BigInt minor units (cents, `$0.01`)** with `HALF_UP` rounding:

1. **Tax-Delta Rounding Stage (Exact Specification)**:
   - For any taxable income `Y` (cents):
     1. Compute `grossFedTax(Y)` via exact progressive tier summation with `roundAt = 'total'` (`HALF_UP` to nearest cent once across all brackets).
     2. Compute `bpaAmount(Y) = 1645200 - roundHalfUp(clamp(Y - 18144000, 0, 7704200) * 162300 / 7704200)` and `bpaCredit(Y) = roundHalfUp(bpaAmount(Y) * 1400 / 10000)`.
     3. Compute `basicFedTax(Y) = max(0, grossFedTax(Y) - bpaCredit(Y))`.
   - `unabatedFederalTaxSavings = basicFedTax(taxableIncome) - basicFedTax(max(0, taxableIncome - deductibleAmount))`.
   - `federalTaxSavings = province === 'QC' ? roundHalfUp(unabatedFederalTaxSavings * 835 / 1000) : unabatedFederalTaxSavings`.
2. **Relief Share Clamping**: `effectiveReliefShareBps = min(10000, roundHalfUp(totalAnnualReliefCents * 10000 / marketAnnualTotalCents))` when `marketAnnualTotalCents > 0`; UI explicitly flags flat-fee scenarios where `annualParentCostCents > marketAnnualTotalCents`.

---

### 3.3 Eligibility, Exceptions & Exclusions

- **Out-of-Scope Exclusions**: Territories (YT, NT, NU); provincial/territorial income taxes; provincial income-tested fee subsidies (BC ACCB, ON CARE, NB low-income assistance, QC refundable credit for unsubsidized care); **BC school-age CCFRI**; **Alberta independent preschools** ($100/mo grant); CRA Form T778 Part D monthly part-time school calculations; Canada Child Benefit (CCB) net-income clawback boost.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (Default — Ontario `$22/day` Cap + `$58,523` Bracket Straddle)**: `ON`, `cwelcc`, `preschool`, `1 child`, `$65/d`, `21d`, `12m`, `earned=$62,000`, `taxable=$62,000`, `2026-06-15` → `annualParentCost=$5,544.00`, `deductible=$5,544.00`, `fedTaxSaved = ($3,477 × 20.5% + $2,067 × 14.0%) = $1,002.17` → **`netAnnualCost=$4,541.83`**
2. **Case 2 (Quebec `$9.65/day` CPE + 16.5% Quebec Abatement)**: `QC`, `cwelcc`, `infant`, `1 child`, `$55/d`, `21d`, `12m`, `earned=$80,000`, `taxable=$80,000`, `2026-06-15` → `annualParentCost=$2,431.80`, `unabated=$498.52`, `fedTaxSaved = round($498.52 × 0.835) = $416.26` → **`netAnnualCost=$2,015.54`**
3. **Case 3 (Alberta `$326.25/mo` × 2 + `2/3` Cap + BPA `$16,452` Zero-Tax Floor)**: `AB`, `cwelcc`, `preschool`, `2 children`, `$60/d`, `21d`, `12m`, `earned=$9,000`, `taxable=$9,000`, `2026-06-15` → `annualParentCost=$7,830.00`, `deductible=$6,000.00`, `basicFedTax($9,000)=$0.00` → **`fedTaxSaved=$0.00`, `netAnnualCost=$7,830.00`**
4. **Case 4 (2026 CRA T4127 High-Income BPA Phase-Down at `$220,000`)**: `ON`, `unsubsidized`, `preschool`, `1 child`, `$65/d`, `21d`, `12m`, `earned=$220,000`, `taxable=$220,000`, `2026-06-15` → `annualParentCost=$16,380.00`, `deductible=$8,000.00`; Before: `gross=$48,115.33 - bpaCredit $2,189.56 = $45,925.77`; After (`$212,000`): `gross=$45,795.33 - bpaCredit $2,213.15 = $43,582.18` → **`fedTaxSaved=$2,343.59`, `netAnnualCost=$14,036.41`**
5. **Case 5 (BC CCFRI Part-Time Pro-Rata `10/20` Days)**: `BC`, `cwelcc`, `infant (<36m)`, `1 child`, `$65/d`, `10d`, `12m`, `earned=$70,000`, `taxable=$70,000`, `2026-06-15` → Market `$650/mo`, pro-rated reduction `$900 × 10/20 = $450/mo`, pro-rated floor `$100/mo` → `parentMonthly=$200.00`, `annualParentCost=$2,400.00`, 20.5% tax saved `$492.00` → **`netAnnualCost=$1,908.00`**

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 baseline + Codex R0 dual-verification corrections | `verified-enacted-in-force` | S1–S12 | R0 dual-verified (Codex `01a2c70a-3a8b-7980-808c-0f6313c7b6c1`) |
| `2026-12-30` | Codex R1 statutory hardening: CRA T4127 2026 BPA high-income phase-down (`$16,452`→`$14,829`), BC CCFRI part-time `days/20` pro-rata, NB 4m+8m calendar-year split note, BC `<36m` & NS `<18m` dynamic age labels, direct NB/NS/BC/T4127/S1-F3-C1 URLs | `verified-enacted-in-force` | S2, S3, S9, S11, S12 | Updated `LAW-SPEC.md`, `descriptor.json`, Oracles (30 total), and UI |
| `2026-12-30` | Codex R2 doc/disclosure polish: Folio S1-F3-C1 ¶1.31 exact separation wording, `netIncome = taxableIncome` BPA phase-down disclosure, direct Canada.ca CWELCC agreements + MB/PE/NL URLs | `verified-enacted-in-force` | S3, S13–S16 | Updated `LAW-SPEC.md`, `locales.js`, `index.html` |
| `2026-12-30` | Canada–Ontario 4-year CWELCC extension (2027-03-31 to 2031-03-31; $22/day cap through 2027-06-30) | `enacted-future-scheduled` | S16 | Documented as future milestone; 2026 active calculation retains S6 $22/day cap |

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
