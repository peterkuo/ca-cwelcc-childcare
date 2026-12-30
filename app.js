'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof CaCwelccChildcareCalc !== 'undefined' ? CaCwelccChildcareCalc : null);

if (!calcMod) {
  throw new Error('CaCwelccChildcareCalc (calc.js) must be loaded before app.js');
}

const {
  isLawReviewDue,
  MAX_MARKET_DAILY_FEE_CENTS,
  MAX_INCOME_CENTS,
  MIN_CHILDREN,
  MAX_CHILDREN,
  MIN_DAYS,
  MAX_DAYS,
  MIN_MONTHS,
  MAX_MONTHS,
  MAX_WEEKS,
  VALID_RULE_PERIODS,
  VALID_PROVINCES,
  VALID_PROGRAMS,
  VALID_AGE_TIERS,
  VALID_YES_NO,
  VALID_CLAIMANT_MODES,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtCadCents,
  fmtPctBps,
  formatCentsForInput,
  encodeScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const STORAGE_KEY = 'ca-cwelcc-childcare.state.v1';
  const OPTIN_KEY = 'ca-cwelcc-childcare.storageOptIn';
  const LANG_STORAGE_KEY = 'ca-cwelcc-childcare.lang';

  // R266 guardrail: EVERY derived output node (including dynamic labels & traceRuleVal)
  // MUST retract to '—' whenever any draft, cross-field rule, or scenario hash is invalid.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroLabelOut',
    'heroPayOut', 'heroSubOut',
    'barMarketVal', 'barReliefVal', 'barNetVal',
    'parentOut', 'parentSub',
    'cwelccOut', 'cwelccSub',
    'deductOut', 'deductSub',
    'fedTaxOut', 'fedTaxSub',
    'traceRuleVal'
  ]);

  const PRESET_BTN_MAP = [
    ['onCwelcc62k', 'presetOnBtn'],
    ['qcCpe80k', 'presetQcBtn'],
    ['abFlat2Kids', 'presetAbBtn'],
    ['bcCcfriInfant', 'presetBcBtn']
  ];

  let activeLang = 'en';
  let langPref = 'auto';
  let storageOptIn = false;
  let state = { ...DEFAULT_STATE };
  let drafts = {};
  let lastValidResult = null;
  let shareIncludeScenario = false;
  let historyUndo = [];
  let historyRedo = [];
  let toastUndoSnapshot = null;
  let toastTimer = null;
  let hashInvalidBanner = false;

  const t = key => (messages[activeLang] && messages[activeLang][key]) || messages.en[key] || key;

  function safeStorageNormalize(raw) {
    const obj = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const clampInt = (v, min, max, fb) =>
      typeof v === 'number' && Number.isSafeInteger(v) ? Math.min(max, Math.max(min, v)) : fb;
    const province = VALID_PROVINCES.includes(obj.province) ? obj.province : DEFAULT_STATE.province;
    let programType = VALID_PROGRAMS.includes(obj.programType) ? obj.programType : DEFAULT_STATE.programType;
    if (programType === 'bc_10_day' && province !== 'BC') programType = 'cwelcc';
    return {
      rulePeriod: VALID_RULE_PERIODS.includes(obj.rulePeriod) ? obj.rulePeriod : DEFAULT_STATE.rulePeriod,
      province,
      programType,
      ageTier: VALID_AGE_TIERS.includes(obj.ageTier) ? obj.ageTier : DEFAULT_STATE.ageTier,
      dtcEligible: VALID_YES_NO.includes(obj.dtcEligible) ? obj.dtcEligible : DEFAULT_STATE.dtcEligible,
      numChildren: clampInt(obj.numChildren, MIN_CHILDREN, MAX_CHILDREN, DEFAULT_STATE.numChildren),
      marketDailyFeeCents: clampInt(obj.marketDailyFeeCents, 0, MAX_MARKET_DAILY_FEE_CENTS, DEFAULT_STATE.marketDailyFeeCents),
      careDaysPerMonth: clampInt(obj.careDaysPerMonth, MIN_DAYS, MAX_DAYS, DEFAULT_STATE.careDaysPerMonth),
      monthsPerYear: clampInt(obj.monthsPerYear, MIN_MONTHS, MAX_MONTHS, DEFAULT_STATE.monthsPerYear),
      claimantMode: VALID_CLAIMANT_MODES.includes(obj.claimantMode) ? obj.claimantMode : DEFAULT_STATE.claimantMode,
      exceptionWeeks: clampInt(obj.exceptionWeeks, 0, MAX_WEEKS, DEFAULT_STATE.exceptionWeeks),
      earnedIncomeCents: clampInt(obj.earnedIncomeCents, 0, MAX_INCOME_CENTS, DEFAULT_STATE.earnedIncomeCents),
      taxableIncomeCents: clampInt(obj.taxableIncomeCents, 0, MAX_INCOME_CENTS, DEFAULT_STATE.taxableIncomeCents)
    };
  }

  function statesMatch(a, b) {
    return a.rulePeriod === b.rulePeriod &&
      a.province === b.province &&
      a.programType === b.programType &&
      a.ageTier === b.ageTier &&
      a.dtcEligible === b.dtcEligible &&
      a.numChildren === b.numChildren &&
      a.marketDailyFeeCents === b.marketDailyFeeCents &&
      a.careDaysPerMonth === b.careDaysPerMonth &&
      a.monthsPerYear === b.monthsPerYear &&
      a.claimantMode === b.claimantMode &&
      a.exceptionWeeks === b.exceptionWeeks &&
      a.earnedIncomeCents === b.earnedIncomeCents &&
      a.taxableIncomeCents === b.taxableIncomeCents;
  }

  function clearAllAppStorage() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(OPTIN_KEY);
      localStorage.removeItem(LANG_STORAGE_KEY);
      localStorage.removeItem('ca-cwelcc-childcare.state.v2');
      localStorage.removeItem('ca-cwelcc-childcare:v1');
      localStorage.removeItem('ca-cwelcc-childcare:lang');
    } catch { /* ignore */ }
  }

  function loadSavedState() {
    try {
      const optRaw = localStorage.getItem(OPTIN_KEY);
      storageOptIn = optRaw === '1';
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
      if (!storageOptIn) return;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) || parsed.schemaVersion !== 1 || !parsed.state) {
        if (el('storageBanner')) el('storageBanner').hidden = false;
        return;
      }
      state = safeStorageNormalize(parsed.state);
    } catch {
      if (el('storageBanner')) el('storageBanner').hidden = false;
    }
  }

  // P0-01: Strict opt-in storage — NEVER write localStorage unless user explicitly opted in!
  function saveState() {
    if (!storageOptIn) return;
    try {
      localStorage.setItem(OPTIN_KEY, '1');
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 1, state }));
    } catch { /* ignore private browsing quota */ }
  }

  function loadLangPref() {
    try {
      if (localStorage.getItem(OPTIN_KEY) === '1') {
        const saved = localStorage.getItem(LANG_STORAGE_KEY);
        if (saved === 'en' || saved === 'fr' || saved === 'auto') langPref = saved;
      }
    } catch { /* ignore */ }
    activeLang = langPref === 'auto'
      ? detectLanguage(navigator.languages || [navigator.language || 'en'], 'en')
      : langPref;
  }

  function syncDynamicAgeLabels() {
    const inf = el('ageInfantBtn');
    const pre = el('agePreschoolBtn');
    if (!inf || !pre) return;
    if (state.province === 'BC') {
      inf.textContent = t('ageInfantBc');
      pre.textContent = t('agePreschoolBc');
    } else if (state.province === 'NS') {
      inf.textContent = t('ageInfantNs');
      pre.textContent = t('agePreschoolNs');
    } else {
      inf.textContent = t('ageInfantBtn');
      pre.textContent = t('agePreschoolBtn');
    }
  }

  function applyLanguage() {
    document.documentElement.lang = activeLang;
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (key && messages[activeLang] && messages[activeLang][key]) {
        node.textContent = messages[activeLang][key];
      }
    }
    syncDynamicAgeLabels();
    const langSel = el('language');
    if (langSel) {
      langSel.innerHTML = '';
      const opts = [
        ['auto', t('auto')],
        ['en', messages.en.name],
        ['fr', messages.fr.name]
      ];
      for (const [val, label] of opts) {
        const o = document.createElement('option');
        o.value = val;
        o.textContent = label;
        if (val === langPref) o.selected = true;
        langSel.appendChild(o);
      }
    }
    const fb = el('feedback');
    if (fb) fb.href = `https://peterkuo.github.io/webApps/feedback/?app=ca-cwelcc-childcare&lang=${activeLang}`;
    const ver = el('version');
    if (ver && typeof RELEASE === 'string') ver.textContent = RELEASE;
    const activeVer = el('activeVersion');
    if (activeVer && typeof RELEASE === 'string') activeVer.textContent = RELEASE;
  }

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const undoBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = msg;
    if (undoBtn) undoBtn.hidden = !withUndo;
    try {
      if (!toast.matches(':popover-open')) toast.showPopover();
    } catch {
      toast.hidden = false;
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      try {
        if (toast.matches(':popover-open')) toast.hidePopover();
      } catch {
        toast.hidden = true;
      }
    }, 3600);
  }

  function pushUndo(prev) {
    historyUndo.push({ ...prev });
    if (historyUndo.length > 40) historyUndo.shift();
    historyRedo = [];
    syncUndoButtons();
  }

  function syncUndoButtons() {
    if (el('undoStepBtn')) el('undoStepBtn').disabled = historyUndo.length === 0;
    if (el('redoStepBtn')) el('redoStepBtn').disabled = historyRedo.length === 0;
  }

  function syncInputsFromState() {
    if (el('provinceSelect')) el('provinceSelect').value = state.province;
    if (el('periodSelect')) el('periodSelect').value = state.rulePeriod;

    const setPressed = (id, cond) => {
      const btn = el(id);
      if (btn) btn.setAttribute('aria-pressed', cond ? 'true' : 'false');
    };
    setPressed('progCwelccBtn', state.programType === 'cwelcc');
    setPressed('progBc10Btn', state.programType === 'bc_10_day');
    setPressed('progUnsubBtn', state.programType === 'unsubsidized');

    setPressed('ageInfantBtn', state.ageTier === 'infant');
    setPressed('agePreschoolBtn', state.ageTier === 'preschool');
    setPressed('ageKinderBtn', state.ageTier === 'kindergarten');
    setPressed('ageSchoolBtn', state.ageTier === 'school_age');
    syncDynamicAgeLabels();

    setPressed('dtcNoBtn', state.dtcEligible === 'no');
    setPressed('dtcYesBtn', state.dtcEligible === 'yes');

    setPressed('claimLowerBtn', state.claimantMode === 'lower_spouse_or_single');
    setPressed('claimHigherBtn', state.claimantMode === 'higher_spouse_exception');

    const syncField = (id, draftKey, valStr) => {
      const inp = el(id);
      if (!inp) return;
      if (Object.hasOwn(drafts, draftKey)) {
        if (inp.value !== drafts[draftKey]) inp.value = drafts[draftKey];
      } else {
        inp.value = valStr;
      }
    };
    syncField('marketDailyFeeInput', 'marketDailyFeeCad', formatCentsForInput(state.marketDailyFeeCents));
    syncField('careDaysInput', 'careDaysPerMonth', String(state.careDaysPerMonth));
    syncField('numChildrenInput', 'numChildren', String(state.numChildren));
    syncField('monthsInput', 'monthsPerYear', String(state.monthsPerYear));
    syncField('earnedIncomeInput', 'earnedIncomeCad', formatCentsForInput(state.earnedIncomeCents));
    syncField('taxableIncomeInput', 'taxableIncomeCad', formatCentsForInput(state.taxableIncomeCents));
    syncField('exceptionWeeksInput', 'exceptionWeeks', String(state.exceptionWeeks));

    const weeksDisabled = state.claimantMode !== 'higher_spouse_exception';
    if (el('exceptionWeeksInput')) el('exceptionWeeksInput').disabled = weeksDisabled;
    if (el('weeksDown')) el('weeksDown').disabled = weeksDisabled;
    if (el('weeksUp')) el('weeksUp').disabled = weeksDisabled;

    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      setPressed(btnId, Object.keys(drafts).length === 0 && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function clearInvalidAttrs() {
    for (const id of ['marketDailyFeeInput', 'careDaysInput', 'numChildrenInput', 'monthsInput', 'earnedIncomeInput', 'taxableIncomeInput', 'exceptionWeeksInput']) {
      const inp = el(id);
      if (inp) inp.removeAttribute('aria-invalid');
    }
    if (el('fieldErrorMsg')) {
      el('fieldErrorMsg').hidden = true;
      el('fieldErrorMsg').textContent = '';
    }
  }

  function setActionsDisabled(disabled) {
    for (const id of ['shareBtn', 'copySummary', 'exportCsvBtn', 'printBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = disabled;
    }
  }

  function retractOutputs(errorMsg, errorDomId) {
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    for (const fillId of ['barMarketFill', 'barReliefFill', 'barNetFill']) {
      const f = el(fillId);
      if (f) f.style.width = '0%';
    }
    if (el('heroPayOut')) el('heroPayOut').classList.add('muted-hero');
    if (el('statusPill')) {
      el('statusPill').dataset.status = 'warn';
      el('statusPill').textContent = t('statusInvalid');
    }
    if (el('insightBanner')) {
      el('insightBanner').dataset.tone = 'warn';
      el('insightBanner').textContent = errorMsg;
    }
    if (el('fieldErrorMsg')) {
      el('fieldErrorMsg').hidden = false;
      el('fieldErrorMsg').textContent = errorMsg;
    }
    if (errorDomId && el(errorDomId)) {
      el(errorDomId).setAttribute('aria-invalid', 'true');
    }
    setActionsDisabled(true);
  }

  function errorMessageForResult(res) {
    if (res.errorKind === 'bc10day' || res.errorField === 'programType') return t('errBc10Day');
    if (res.errorKind === 'fee' || res.errorField === 'marketDailyFeeCad') return t('errFee');
    if (res.errorKind === 'days' || res.errorField === 'careDaysPerMonth') return t('errDays');
    if (res.errorKind === 'months' || res.errorField === 'monthsPerYear') return t('errMonths');
    if (res.errorKind === 'children' || res.errorField === 'numChildren') return t('errChildren');
    if (res.errorKind === 'weeks' || res.errorField === 'exceptionWeeks') return t('errWeeks');
    if (res.errorKind === 'earned' || res.errorKind === 'taxable') return t('errIncome');
    return t('errorRecovery');
  }

  function describeProvinceRule(s, res) {
    if (!res.cwelccEligible) {
      return activeLang === 'fr' ? 'Tarif marché (hors AGJE)' : 'Market rate (non-CWELCC)';
    }
    const p = s.province;
    if (p === 'ON') return 'ON $22.00/day cap';
    if (p === 'QC') return 'QC $9.65/day CPE (2026)';
    if (p === 'AB') {
      if (s.careDaysPerMonth >= 12) return 'AB $326.25/mo flat (FT)';
      if (s.careDaysPerMonth >= 6) return 'AB $230.00/mo flat (PT)';
      return 'AB <50h/mo market rate';
    }
    if (p === 'BC') {
      if (s.programType === 'bc_10_day') return 'BC $10/Day ($200/mo cap)';
      return s.careDaysPerMonth < 20 ? `BC CCFRI (${s.careDaysPerMonth}/20 pro-rata)` : 'BC CCFRI ($200/mo floor)';
    }
    if (p === 'SK') return s.careDaysPerMonth >= 10 ? 'SK $217.50/mo flat (>=10d)' : 'SK $10.00/day (<10d)';
    if (p === 'NB') {
      const cap = s.ageTier === 'infant' ? (res.isPostMay2026 ? '$19/d' : '$21/d') : (res.isPostMay2026 ? '$16/d' : '$18/d');
      return `NB ${cap} (${res.isPostMay2026 ? 'from May 1' : 'Jan–Apr'})`;
    }
    if (p === 'NS') return s.ageTier === 'infant' ? 'NS −$23.00/day (<18m)' : 'NS −$18.25/day (18m–5y)';
    return `${p} $10.00/day cap`;
  }

  function buildInsight(s, res) {
    const parts = [];
    if (s.province === 'QC' && res.cwelccEligible) {
      parts.push(activeLang === 'fr'
        ? `Québec 2026 : contribution réduite de 9,65 $/j (non admissible au crédit provincial remboursable; abattement fédéral de 16,5 % appliqué à la ligne 44000).`
        : `Quebec 2026: $9.65/day reduced contribution is ineligible for Quebec’s provincial refundable credit, while federal Line 21400 savings reflect the 16.5% Quebec Abatement (Line 44000).`);
    } else if (s.province === 'NB' && res.cwelccEligible) {
      const p1Cap = s.ageTier === 'infant' ? 2100 : 1800;
      const p2Cap = s.ageTier === 'infant' ? 1900 : 1600;
      const splitAnnual = (Math.min(s.marketDailyFeeCents, p1Cap) * 4 + Math.min(s.marketDailyFeeCents, p2Cap) * 8) * s.careDaysPerMonth * s.numChildren;
      parts.push(activeLang === 'fr'
        ? `N.-B. (taux constant ${res.isPostMay2026 ? 'dès le 1er mai' : 'janv.–avr.'}) : pour l’année civile 2026 combinée (4 mois P1 + 8 mois P2), les frais parentaux s’élèvent à ${fmtCadCents(splitAnnual)}/an.`
        : `NB constant-rate annualized (${res.isPostMay2026 ? 'from May 1' : 'Jan–Apr'}). Full 2026 calendar-year split (4 mo P1 + 8 mo P2) = ${fmtCadCents(splitAnnual)}/yr parent fee.`);
    } else {
      parts.push(`${describeProvinceRule(s, res)}.`);
    }

    if (res.taxBeforeDeductionCents === 0 && res.deductibleAmountCents > 0) {
      parts.push(activeLang === 'fr'
        ? `Revenu imposable ≤ MPB fédéral 2026 (16 452 $) : l’impôt fédéral avant déduction est déjà de 0,00 $.`
        : `Taxable income is at or below the 2026 Federal Basic Personal Amount (C$16,452): federal tax before deduction is already C$0.00.`);
    } else if (res.deductibleAmountCents < res.annualParentCostCents) {
      parts.push(activeLang === 'fr'
        ? `Déduction ARC T778 plafonnée à ${fmtCadCents(res.deductibleAmountCents)} (sur ${fmtCadCents(res.annualParentCostCents)} payés).`
        : `CRA Form T778 deduction capped at ${fmtCadCents(res.deductibleAmountCents)} (of ${fmtCadCents(res.annualParentCostCents)} paid).`);
    } else {
      parts.push(activeLang === 'fr'
        ? `Déduction ARC T778 de ${fmtCadCents(res.deductibleAmountCents)} économisant ${fmtCadCents(res.federalTaxSavingsCents)} en impôt fédéral 2026.`
        : `CRA Form T778 deduction of ${fmtCadCents(res.deductibleAmountCents)} saves ${fmtCadCents(res.federalTaxSavingsCents)} in 2026 federal tax.`);
    }
    return parts.join(' ');
  }

  function render() {
    clearInvalidAttrs();
    syncInputsFromState();

    if (hashInvalidBanner) {
      retractOutputs(t('toastInvalidHash'), null);
      return;
    }

    const res = evaluateRuntimeWithDrafts(state, drafts);
    if (!res.ok) {
      retractOutputs(errorMessageForResult(res), res.errorDomId);
      return;
    }

    lastValidResult = res;
    if (Object.keys(drafts).length === 0) {
      state = { ...res.state };
    }
    setActionsDisabled(false);

    if (el('heroLabelOut')) el('heroLabelOut').textContent = t('heroLabel');
    if (el('heroPayOut')) {
      el('heroPayOut').classList.remove('muted-hero');
      el('heroPayOut').textContent = fmtCadCents(res.netAnnualCostCents);
    }
    if (el('heroSubOut')) {
      const moStr = fmtCadCents(res.netMonthlyCostCents);
      const pStr = fmtCadCents(res.annualParentCostCents);
      const taxStr = fmtCadCents(res.federalTaxSavingsCents);
      const flatAbove = res.annualParentCostCents > res.marketAnnualTotalCents;
      const tail = flatAbove
        ? t('flatAboveMarket')
        : (activeLang === 'fr' ? `${fmtPctBps(res.effectiveReliefShareBps)} d’allègement` : `${fmtPctBps(res.effectiveReliefShareBps)} total relief`);
      el('heroSubOut').textContent = activeLang === 'fr'
        ? `${moStr}/mois net · Frais ${pStr}/an − Impôt féd. ${taxStr}/an (${tail})`
        : `${moStr}/mo net · Parent fee ${pStr}/yr − Fed tax saved ${taxStr}/yr (${tail})`;
    }

    if (el('statusPill')) {
      el('statusPill').dataset.status = res.cwelccEligible ? 'ok' : 'warn';
      el('statusPill').textContent = res.cwelccEligible ? t('statusCwelccActive') : t('statusUnsubsidized');
    }

    const maxBar = Math.max(1, res.marketAnnualTotalCents, res.annualParentCostCents);
    const pctOf = v => `${Math.min(100, Math.max(0, Math.round((v / maxBar) * 1000) / 10))}%`;
    if (el('barMarketFill')) el('barMarketFill').style.width = pctOf(res.marketAnnualTotalCents);
    if (el('barMarketVal')) el('barMarketVal').textContent = fmtCadCents(res.marketAnnualTotalCents);
    if (el('barReliefFill')) el('barReliefFill').style.width = pctOf(res.totalAnnualReliefCents);
    if (el('barReliefVal')) el('barReliefVal').textContent = fmtCadCents(res.totalAnnualReliefCents);
    if (el('barNetFill')) el('barNetFill').style.width = pctOf(res.netAnnualCostCents);
    if (el('barNetVal')) el('barNetVal').textContent = fmtCadCents(res.netAnnualCostCents);

    if (el('parentOut')) el('parentOut').textContent = `${fmtCadCents(res.annualParentCostCents)}/yr`;
    if (el('parentSub')) el('parentSub').textContent = `${fmtCadCents(res.monthlyParentCostCents)}/mo · ${describeProvinceRule(res.state, res)}`;

    if (el('cwelccOut')) el('cwelccOut').textContent = `${fmtCadCents(res.annualCwelccSavingsCents)}/yr`;
    if (el('cwelccSub')) {
      el('cwelccSub').textContent = res.annualParentCostCents > res.marketAnnualTotalCents
        ? t('flatAboveMarket')
        : `vs ${fmtCadCents(res.marketAnnualTotalCents)}/yr market`;
    }

    if (el('deductOut')) el('deductOut').textContent = fmtCadCents(res.deductibleAmountCents);
    if (el('deductSub')) {
      const excPart = res.state.claimantMode === 'higher_spouse_exception'
        ? ` · Part C ${fmtCadCents(res.weeklyExceptionCapCents)}`
        : '';
      el('deductSub').textContent = `Cap: ${fmtCadCents(res.totalAnnualChildLimitCents)} child · ${fmtCadCents(res.earnedIncomeCapCents)} (2/3)${excPart}`;
    }

    if (el('fedTaxOut')) el('fedTaxOut').textContent = fmtCadCents(res.federalTaxSavingsCents);
    if (el('fedTaxSub')) {
      el('fedTaxSub').textContent = res.isQuebec
        ? `QC 16.5% abatement (unabated ${fmtCadCents(res.unabatedFederalTaxSavingsCents)})`
        : `2026 brackets (14%–33%) & T4127 BPA`;
    }

    if (el('traceRuleVal')) el('traceRuleVal').textContent = res.ruleSetId;

    if (el('insightBanner')) {
      el('insightBanner').dataset.tone = res.taxBeforeDeductionCents === 0 && res.deductibleAmountCents > 0 ? 'warn' : 'info';
      el('insightBanner').textContent = buildInsight(res.state, res);
    }
  }

  // P1-03: Preserve raw invalid drafts across mode/select/toggle changes!
  function commitPatch(patch, { clearDrafts = false } = {}) {
    hashInvalidBanner = false;
    const prev = { ...state };
    const next = { ...state, ...patch };
    if (patch.province && patch.province !== 'BC' && next.programType === 'bc_10_day') {
      next.programType = 'cwelcc';
    }
    pushUndo(prev);
    state = next;
    if (clearDrafts) drafts = {};
    saveState();
    render();
  }

  function handleTextDraft(draftKey, stateKey, rawVal, parseFn) {
    hashInvalidBanner = false;
    drafts[draftKey] = rawVal;
    const p = parseFn(rawVal);
    if (p.ok) {
      delete drafts[draftKey];
      state[stateKey] = p.value;
      saveState();
    }
    render();
  }

  function stepIntField(key, draftKey, delta, min, max) {
    hashInvalidBanner = false;
    const cur = state[key];
    const next = Math.min(max, Math.max(min, cur + delta));
    if (next === cur && !Object.hasOwn(drafts, draftKey)) return;
    pushUndo(state);
    state[key] = next;
    delete drafts[draftKey];
    saveState();
    render();
  }

  function buildSummaryText() {
    if (!lastValidResult) return '';
    const r = lastValidResult;
    const s = r.state;
    const lines = [
      `Canada 2026 Childcare & CRA Form T778 Estimate (${s.province} · ${r.ruleSetId})`,
      `Program: ${s.programType} | Age: ${s.ageTier} | Children: ${s.numChildren} | DTC: ${s.dtcEligible}`,
      `Market Baseline: ${fmtCadCents(r.marketAnnualTotalCents)}/yr`,
      `Parent Out-of-Pocket: ${fmtCadCents(r.annualParentCostCents)}/yr (${fmtCadCents(r.monthlyParentCostCents)}/mo)`,
      `CWELCC / Provincial Savings: ${fmtCadCents(r.annualCwelccSavingsCents)}/yr`,
      `CRA Form T778 Deduction (Line 21400): ${fmtCadCents(r.deductibleAmountCents)}`,
      `2026 Federal Tax Saved (T4127 BPA${r.isQuebec ? ' & 16.5% QC Abatement' : ''}): ${fmtCadCents(r.federalTaxSavingsCents)}`,
      `Net After-Tax Childcare Cost: ${fmtCadCents(r.netAnnualCostCents)}/yr (${fmtCadCents(r.netMonthlyCostCents)}/mo)`
    ];
    return lines.join('\n');
  }

  function buildShareUrl() {
    const base = `${location.origin}${location.pathname}`;
    if (!shareIncludeScenario || !lastValidResult) return base;
    return `${base}${encodeScenarioHash(lastValidResult.state)}`;
  }

  async function copyTextSafe(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast(t('toastCopied'));
        return;
      }
    } catch { /* fallback below */ }
    const box = el('copyFallbackBox');
    const area = el('copyFallbackArea');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }

  function exportCsv() {
    if (!lastValidResult) return;
    const r = lastValidResult;
    const rows = [
      ['Metric', 'Value'],
      ['Rule Set', r.ruleSetId],
      ['Province', r.state.province],
      ['Program', r.state.programType],
      ['Age Tier', r.state.ageTier],
      ['Children', String(r.state.numChildren)],
      ['Market Annual Cost (CAD)', formatCentsForInput(r.marketAnnualTotalCents)],
      ['Parent Annual Out-of-Pocket (CAD)', formatCentsForInput(r.annualParentCostCents)],
      ['CWELCC Annual Savings (CAD)', formatCentsForInput(r.annualCwelccSavingsCents)],
      ['CRA T778 Deductible Amount (CAD)', formatCentsForInput(r.deductibleAmountCents)],
      ['2026 Federal Tax Savings (CAD)', formatCentsForInput(r.federalTaxSavingsCents)],
      ['Net Annual Childcare Cost (CAD)', formatCentsForInput(r.netAnnualCostCents)],
      ['Net Monthly Childcare Cost (CAD)', formatCentsForInput(r.netMonthlyCostCents)]
    ];
    const csv = CalculatorKit.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ca-cwelcc-childcare-${r.state.province.toLowerCase()}-2026.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('toastCsv'));
  }

  function applyHashFromLocation() {
    const rawHash = location.hash || '';
    const parsed = parseScenarioHashStatus(rawHash);
    if (parsed.status === 'empty') {
      hashInvalidBanner = false;
      render();
      return;
    }
    if (parsed.status === 'valid') {
      hashInvalidBanner = false;
      state = parsed.state;
      drafts = {};
      render();
      return;
    }
    hashInvalidBanner = true;
    render();
    showToast(t('toastInvalidHash'));
  }

  function wireEvents() {
    el('provinceSelect')?.addEventListener('change', e => commitPatch({ province: e.target.value }));
    el('periodSelect')?.addEventListener('change', e => commitPatch({ rulePeriod: e.target.value }));

    el('progCwelccBtn')?.addEventListener('click', () => commitPatch({ programType: 'cwelcc' }));
    el('progBc10Btn')?.addEventListener('click', () => commitPatch({ programType: 'bc_10_day' }));
    el('progUnsubBtn')?.addEventListener('click', () => commitPatch({ programType: 'unsubsidized' }));

    el('ageInfantBtn')?.addEventListener('click', () => commitPatch({ ageTier: 'infant' }));
    el('agePreschoolBtn')?.addEventListener('click', () => commitPatch({ ageTier: 'preschool' }));
    el('ageKinderBtn')?.addEventListener('click', () => commitPatch({ ageTier: 'kindergarten' }));
    el('ageSchoolBtn')?.addEventListener('click', () => commitPatch({ ageTier: 'school_age' }));

    el('dtcNoBtn')?.addEventListener('click', () => commitPatch({ dtcEligible: 'no' }));
    el('dtcYesBtn')?.addEventListener('click', () => commitPatch({ dtcEligible: 'yes' }));

    el('claimLowerBtn')?.addEventListener('click', () => commitPatch({ claimantMode: 'lower_spouse_or_single' }));
    // P1-03: Never auto-mutate exceptionWeeks from 0 to 36!
    el('claimHigherBtn')?.addEventListener('click', () => commitPatch({ claimantMode: 'higher_spouse_exception' }));

    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.addEventListener('click', () => commitPatch({ ...SCENARIO_PRESETS[presetKey] }, { clearDrafts: true }));
    }

    el('marketDailyFeeInput')?.addEventListener('input', e =>
      handleTextDraft('marketDailyFeeCad', 'marketDailyFeeCents', e.target.value, v => calcMod.parseCadCentsStrict(v, { minCents: 0, maxCents: MAX_MARKET_DAILY_FEE_CENTS })));
    el('careDaysInput')?.addEventListener('input', e =>
      handleTextDraft('careDaysPerMonth', 'careDaysPerMonth', e.target.value, v => calcMod.parseIntStrict(v, { min: MIN_DAYS, max: MAX_DAYS })));
    el('numChildrenInput')?.addEventListener('input', e =>
      handleTextDraft('numChildren', 'numChildren', e.target.value, v => calcMod.parseIntStrict(v, { min: MIN_CHILDREN, max: MAX_CHILDREN })));
    el('monthsInput')?.addEventListener('input', e =>
      handleTextDraft('monthsPerYear', 'monthsPerYear', e.target.value, v => calcMod.parseIntStrict(v, { min: MIN_MONTHS, max: MAX_MONTHS })));
    el('earnedIncomeInput')?.addEventListener('input', e =>
      handleTextDraft('earnedIncomeCad', 'earnedIncomeCents', e.target.value, v => calcMod.parseCadCentsStrict(v, { minCents: 0, maxCents: MAX_INCOME_CENTS })));
    el('taxableIncomeInput')?.addEventListener('input', e =>
      handleTextDraft('taxableIncomeCad', 'taxableIncomeCents', e.target.value, v => calcMod.parseCadCentsStrict(v, { minCents: 0, maxCents: MAX_INCOME_CENTS })));
    el('exceptionWeeksInput')?.addEventListener('input', e =>
      handleTextDraft('exceptionWeeks', 'exceptionWeeks', e.target.value, v => calcMod.parseIntStrict(v, { min: 0, max: MAX_WEEKS })));

    el('feeDown')?.addEventListener('click', () => stepIntField('marketDailyFeeCents', 'marketDailyFeeCad', -500, 0, MAX_MARKET_DAILY_FEE_CENTS));
    el('feeUp')?.addEventListener('click', () => stepIntField('marketDailyFeeCents', 'marketDailyFeeCad', 500, 0, MAX_MARKET_DAILY_FEE_CENTS));
    el('daysDown')?.addEventListener('click', () => stepIntField('careDaysPerMonth', 'careDaysPerMonth', -1, MIN_DAYS, MAX_DAYS));
    el('daysUp')?.addEventListener('click', () => stepIntField('careDaysPerMonth', 'careDaysPerMonth', 1, MIN_DAYS, MAX_DAYS));
    el('kidsDown')?.addEventListener('click', () => stepIntField('numChildren', 'numChildren', -1, MIN_CHILDREN, MAX_CHILDREN));
    el('kidsUp')?.addEventListener('click', () => stepIntField('numChildren', 'numChildren', 1, MIN_CHILDREN, MAX_CHILDREN));
    el('monthsDown')?.addEventListener('click', () => stepIntField('monthsPerYear', 'monthsPerYear', -1, MIN_MONTHS, MAX_MONTHS));
    el('monthsUp')?.addEventListener('click', () => stepIntField('monthsPerYear', 'monthsPerYear', 1, MIN_MONTHS, MAX_MONTHS));
    el('earnedDown')?.addEventListener('click', () => stepIntField('earnedIncomeCents', 'earnedIncomeCad', -500000, 0, MAX_INCOME_CENTS));
    el('earnedUp')?.addEventListener('click', () => stepIntField('earnedIncomeCents', 'earnedIncomeCad', 500000, 0, MAX_INCOME_CENTS));
    el('taxableDown')?.addEventListener('click', () => stepIntField('taxableIncomeCents', 'taxableIncomeCad', -500000, 0, MAX_INCOME_CENTS));
    el('taxableUp')?.addEventListener('click', () => stepIntField('taxableIncomeCents', 'taxableIncomeCad', 500000, 0, MAX_INCOME_CENTS));
    el('weeksDown')?.addEventListener('click', () => stepIntField('exceptionWeeks', 'exceptionWeeks', -4, 0, MAX_WEEKS));
    el('weeksUp')?.addEventListener('click', () => stepIntField('exceptionWeeks', 'exceptionWeeks', 4, 0, MAX_WEEKS));

    el('undoStepBtn')?.addEventListener('click', () => {
      if (!historyUndo.length) return;
      historyRedo.push({ ...state });
      state = historyUndo.pop();
      drafts = {};
      hashInvalidBanner = false;
      syncUndoButtons();
      saveState();
      render();
    });

    el('redoStepBtn')?.addEventListener('click', () => {
      if (!historyRedo.length) return;
      historyUndo.push({ ...state });
      state = historyRedo.pop();
      drafts = {};
      hashInvalidBanner = false;
      syncUndoButtons();
      saveState();
      render();
    });

    el('saveLocalBtn')?.addEventListener('click', () => {
      storageOptIn = !storageOptIn;
      el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
      if (storageOptIn) {
        saveState();
        try { localStorage.setItem(LANG_STORAGE_KEY, langPref); } catch { /* ignore */ }
      } else {
        clearAllAppStorage();
      }
    });

    el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
      shareIncludeScenario = !shareIncludeScenario;
      el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
    });

    // P0-01: Default share sends ONLY clean title + clean URL (zero private summary or # hash).
    // Catch AbortError and return immediately without clipboard fallback!
    el('shareBtn')?.addEventListener('click', async () => {
      const url = buildShareUrl();
      const payload = shareIncludeScenario
        ? { title: t('appTitle'), text: buildSummaryText(), url }
        : { title: t('appTitle'), url };
      if (navigator.share) {
        try {
          await navigator.share(payload);
          showToast(t('toastShared'));
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      await copyTextSafe(shareIncludeScenario ? `${buildSummaryText()}\n${url}` : url);
    });

    el('share')?.addEventListener('click', async () => {
      const cleanUrl = `${location.origin}${location.pathname}`;
      if (navigator.share) {
        try {
          await navigator.share({ title: t('appTitle'), url: cleanUrl });
          showToast(t('toastShared'));
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      await copyTextSafe(cleanUrl);
    });

    el('copySummary')?.addEventListener('click', () => copyTextSafe(buildSummaryText()));
    el('closeCopyFallbackBtn')?.addEventListener('click', () => {
      if (el('copyFallbackBox')) el('copyFallbackBox').hidden = true;
    });
    el('exportCsvBtn')?.addEventListener('click', exportCsv);
    el('printBtn')?.addEventListener('click', () => window.print());

    el('resetBtn')?.addEventListener('click', () => {
      toastUndoSnapshot = { ...state };
      hashInvalidBanner = false;
      state = { ...DEFAULT_STATE };
      drafts = {};
      if (location.hash) history.replaceState(null, '', `${location.pathname}${location.search}`);
      saveState();
      render();
      showToast(t('toastReset'), { withUndo: true });
    });

    el('undoBtn')?.addEventListener('click', () => {
      if (!toastUndoSnapshot) return;
      state = { ...toastUndoSnapshot };
      toastUndoSnapshot = null;
      drafts = {};
      hashInvalidBanner = false;
      saveState();
      render();
    });

    el('recoverStorageBtn')?.addEventListener('click', () => {
      clearAllAppStorage();
      storageOptIn = false;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      if (el('storageBanner')) el('storageBanner').hidden = true;
      state = { ...DEFAULT_STATE };
      drafts = {};
      render();
    });

    el('errorReset')?.addEventListener('click', () => {
      if (el('errorBanner')) el('errorBanner').hidden = true;
      state = { ...DEFAULT_STATE };
      drafts = {};
      hashInvalidBanner = false;
      render();
    });

    const dlg = document.querySelector('dialog');
    el('help')?.addEventListener('click', () => {
      if (dlg && !dlg.open) dlg.showModal();
    });
    el('close')?.addEventListener('click', () => {
      if (dlg && dlg.open) dlg.close();
    });

    el('language')?.addEventListener('change', e => {
      const val = e.target.value;
      langPref = val === 'en' || val === 'fr' ? val : 'auto';
      if (storageOptIn) {
        try { localStorage.setItem(LANG_STORAGE_KEY, langPref); } catch { /* ignore */ }
      }
      activeLang = langPref === 'auto'
        ? detectLanguage(navigator.languages || [navigator.language || 'en'], 'en')
        : langPref;
      applyLanguage();
      render();
    });

    window.addEventListener('hashchange', applyHashFromLocation);
    window.addEventListener('error', () => {
      if (el('errorBanner')) el('errorBanner').hidden = false;
    });
  }

  function init() {
    loadLangPref();
    loadSavedState();
    applyLanguage();
    if (el('lawReview')) {
      try { el('lawReview').hidden = !isLawReviewDue(new Date()); } catch { /* ignore */ }
    }
    wireEvents();
    if (location.hash) {
      applyHashFromLocation();
    } else {
      render();
    }
    syncUndoButtons();
  }

  globalThis.webAppCanReload = () => Object.keys(drafts).length === 0;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = calcMod;
}
})();
