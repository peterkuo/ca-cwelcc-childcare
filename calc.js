'use strict';

// Single-source-of-truth adapter delegating all Canada 2026 CWELCC ($10/Day Childcare across
// 10 provinces, including NB May 1 harmonization, QC $9.65/day + 16.5% abatement, AB $326.25/$230
// flat fees, BC CCFRI $200 floor & $10-a-Day, SK >=10d $217.50, NS $23/$18.25 reductions, MB/NL
// school-age) + CRA Form T778 (Line 21400) & 2026 14% Federal Tax Brackets + $16,452 BPA
// exact CAD-cent BigInt calculations to calculator-kit v1.1.0 + descriptor.
const CaCwelccChildcareCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const P2 = DESCRIPTOR.params.ca2026p2;

const LAW_META = Object.freeze({
  region: 'CA',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('isLawReviewDue requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'America/Toronto',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const MAX_MARKET_DAILY_FEE_CENTS = Number(P2.maxMarketDailyFeeCents); // 50000 ($500.00/day)
const MAX_INCOME_CENTS = Number(P2.maxIncomeCents); // 200000000 ($2,000,000.00)
const MIN_CHILDREN = Number(P2.minChildren); // 1
const MAX_CHILDREN = Number(P2.maxChildren); // 6
const MIN_DAYS = Number(P2.minDays); // 1
const MAX_DAYS = Number(P2.maxDays); // 23
const MIN_MONTHS = Number(P2.minMonths); // 1
const MAX_MONTHS = Number(P2.maxMonths); // 12
const MAX_WEEKS = Number(P2.maxWeeks); // 52

const VALID_RULE_PERIODS = Object.freeze(['2026_p2', '2026_p1']);
const VALID_PROVINCES = Object.freeze(['ON', 'QC', 'AB', 'BC', 'MB', 'SK', 'PE', 'NL', 'NB', 'NS']);
const VALID_PROGRAMS = Object.freeze(['cwelcc', 'bc_10_day', 'unsubsidized']);
const VALID_AGE_TIERS = Object.freeze(['infant', 'preschool', 'kindergarten', 'school_age']);
const VALID_YES_NO = Object.freeze(['no', 'yes']);
const VALID_CLAIMANT_MODES = Object.freeze(['lower_spouse_or_single', 'higher_spouse_exception']);

const DEFAULT_EVALUATION_DATE_P2 = '2026-06-15';
const DEFAULT_EVALUATION_DATE_P1 = '2026-03-15';

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze([
  'rulePeriod',
  'province',
  'programType',
  'ageTier',
  'dtcEligible',
  'numChildren',
  'marketDailyFeeCents',
  'careDaysPerMonth',
  'monthsPerYear',
  'claimantMode',
  'exceptionWeeks',
  'earnedIncomeCents',
  'taxableIncomeCents'
]);
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'marketDailyFeeCad',
  'careDaysPerMonth',
  'monthsPerYear',
  'numChildren',
  'exceptionWeeks',
  'earnedIncomeCad',
  'taxableIncomeCad'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const COMPUTE_INPUT_ALLOWED_KEYS = Object.freeze([
  'rulePeriod',
  'province',
  'programType',
  'ageTier',
  'dtcEligible',
  'numChildren',
  'marketDailyFeeCad',
  'marketDailyFeeCents',
  'careDaysPerMonth',
  'monthsPerYear',
  'claimantMode',
  'exceptionWeeks',
  'earnedIncomeCad',
  'earnedIncomeCents',
  'taxableIncomeCad',
  'taxableIncomeCents',
  'evaluationDate'
]);
const COMPUTE_INPUT_KEY_SET = new Set(COMPUTE_INPUT_ALLOWED_KEYS);

const OPTIONS_ALLOWED_KEYS = Object.freeze([
  'evaluationDate',
  'now'
]);
const OPTIONS_KEY_SET = new Set(OPTIONS_ALLOWED_KEYS);

const HASH_ALLOWED_KEYS = Object.freeze([
  'per', 'pr', 'pg', 'ag', 'dt', 'nc', 'df', 'cd', 'mo', 'cm', 'ew', 'ei', 'ti'
]);
const HASH_KEY_SET = new Set(HASH_ALLOWED_KEYS);

const DEFAULT_STATE = Object.freeze({
  rulePeriod: '2026_p2',
  province: 'ON',
  programType: 'cwelcc',
  ageTier: 'preschool',
  dtcEligible: 'no',
  numChildren: 1,
  marketDailyFeeCents: 6500,
  careDaysPerMonth: 21,
  monthsPerYear: 12,
  claimantMode: 'lower_spouse_or_single',
  exceptionWeeks: 0,
  earnedIncomeCents: 6200000,
  taxableIncomeCents: 6200000
});

const SCENARIO_PRESETS = Object.freeze({
  onCwelcc62k: DEFAULT_STATE,
  qcCpe80k: Object.freeze({
    rulePeriod: '2026_p2',
    province: 'QC',
    programType: 'cwelcc',
    ageTier: 'infant',
    dtcEligible: 'no',
    numChildren: 1,
    marketDailyFeeCents: 5500,
    careDaysPerMonth: 21,
    monthsPerYear: 12,
    claimantMode: 'lower_spouse_or_single',
    exceptionWeeks: 0,
    earnedIncomeCents: 8000000,
    taxableIncomeCents: 8000000
  }),
  abFlat2Kids: Object.freeze({
    rulePeriod: '2026_p2',
    province: 'AB',
    programType: 'cwelcc',
    ageTier: 'preschool',
    dtcEligible: 'no',
    numChildren: 2,
    marketDailyFeeCents: 6000,
    careDaysPerMonth: 21,
    monthsPerYear: 12,
    claimantMode: 'lower_spouse_or_single',
    exceptionWeeks: 0,
    earnedIncomeCents: 5500000,
    taxableIncomeCents: 5500000
  }),
  bcCcfriInfant: Object.freeze({
    rulePeriod: '2026_p2',
    province: 'BC',
    programType: 'cwelcc',
    ageTier: 'infant',
    dtcEligible: 'no',
    numChildren: 1,
    marketDailyFeeCents: 6500,
    careDaysPerMonth: 21,
    monthsPerYear: 12,
    claimantMode: 'lower_spouse_or_single',
    exceptionWeeks: 0,
    earnedIncomeCents: 12500000,
    taxableIncomeCents: 12500000
  })
});

// Shared v1.1.0 BigInt currency formatters (exact, immune to float precision loss)
function fmtCad(n) {
  const minor = CK.roundMajorNumberToMinorBigInt(n, 2);
  return CK.formatMinorCurrencyBigInt(minor, {
    digits: 2,
    decimal: '.',
    group: ',',
    symbol: 'C$',
    symbolPosition: 'prefix',
    signed: false
  });
}

function fmtSignedCad(n) {
  const minor = CK.roundMajorNumberToMinorBigInt(n, 2);
  return CK.formatMinorCurrencyBigInt(minor, {
    digits: 2,
    decimal: '.',
    group: ',',
    symbol: 'C$',
    symbolPosition: 'prefix',
    signed: true
  });
}

function fmtCadCents(cents) {
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: '.',
    group: ',',
    symbol: 'C$',
    symbolPosition: 'prefix',
    signed: false
  });
}

function fmtSignedCadCents(cents) {
  return CK.formatMinorCurrencyBigInt(cents, {
    digits: 2,
    decimal: '.',
    group: ',',
    symbol: 'C$',
    symbolPosition: 'prefix',
    signed: true
  });
}

function fmtPctBps(bps) {
  const b = typeof bps === 'bigint' ? bps : (typeof bps === 'number' && Number.isSafeInteger(bps) ? BigInt(bps) : null);
  if (b === null) throw new TypeError('fmtPctBps requires a safe integer or BigInt');
  const neg = b < 0n ? '−' : '';
  const absB = b < 0n ? -b : b;
  const whole = absB / 100n;
  const frac = (absB % 100n).toString().padStart(2, '0');
  return `${neg}${whole.toString()}.${frac}%`;
}

function formatCentsForInput(cents) {
  const c = typeof cents === 'bigint' ? cents : (typeof cents === 'number' && Number.isSafeInteger(cents) ? BigInt(cents) : null);
  if (c === null) throw new TypeError('formatCentsForInput requires a safe integer or BigInt');
  if (c < 0n) throw new RangeError('formatCentsForInput requires a non-negative integer');
  const whole = c / 100n;
  const frac = (c % 100n).toString().padStart(2, '0');
  return `${whole.toString()}.${frac}`;
}

function assertValidIntBounds(min, max, name) {
  if (typeof min !== 'number' || !Number.isSafeInteger(min)) {
    throw new TypeError(`${name}: min must be a safe integer`);
  }
  if (typeof max !== 'number' || !Number.isSafeInteger(max)) {
    throw new TypeError(`${name}: max must be a safe integer`);
  }
  if (min > max) {
    throw new RangeError(`${name}: min (${min}) must be <= max (${max})`);
  }
}

function parseCadCentsStrict(raw, { minCents = 0, maxCents = MAX_INCOME_CENTS } = {}) {
  assertValidIntBounds(minCents, maxCents, 'parseCadCentsStrict');
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',')) {
    return { ok: false, status: 'invalid', reason: 'comma-not-allowed', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(minCents),
    max: BigInt(maxCents)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function parseIntStrict(raw, { min = MIN_DAYS, max = MAX_DAYS } = {}) {
  assertValidIntBounds(min, max, 'parseIntStrict');
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (!/^\d+$/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'non-integer', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function rulePeriodForEvaluationDate(isoDate) {
  if (typeof isoDate !== 'string') return null;
  if (isoDate >= '2026-01-01' && isoDate < '2026-05-01') return '2026_p1';
  if (isoDate >= '2026-05-01' && isoDate < '2027-01-01') return '2026_p2';
  return null;
}

function normalizeStateRuntime(raw = {}) {
  CK.assertPlainObjectKeys(raw, RUNTIME_STATE_KEY_SET, {
    allowUndefinedValues: false,
    rejectAccessors: true,
    label: 'state'
  });

  const rulePeriod = Object.hasOwn(raw, 'rulePeriod') ? raw.rulePeriod : DEFAULT_STATE.rulePeriod;
  if (typeof rulePeriod !== 'string' || !VALID_RULE_PERIODS.includes(rulePeriod)) {
    throw new RangeError(`Invalid rulePeriod: ${String(rulePeriod)}`);
  }

  const province = Object.hasOwn(raw, 'province') ? raw.province : DEFAULT_STATE.province;
  if (typeof province !== 'string' || !VALID_PROVINCES.includes(province)) {
    throw new RangeError(`Invalid province: ${String(province)}`);
  }

  const programType = Object.hasOwn(raw, 'programType') ? raw.programType : DEFAULT_STATE.programType;
  if (typeof programType !== 'string' || !VALID_PROGRAMS.includes(programType)) {
    throw new RangeError(`Invalid programType: ${String(programType)}`);
  }

  if (programType === 'bc_10_day' && province !== 'BC') {
    throw new RangeError('bc_10_day programType is only available for BC');
  }

  const ageTier = Object.hasOwn(raw, 'ageTier') ? raw.ageTier : DEFAULT_STATE.ageTier;
  if (typeof ageTier !== 'string' || !VALID_AGE_TIERS.includes(ageTier)) {
    throw new RangeError(`Invalid ageTier: ${String(ageTier)}`);
  }

  const dtcEligible = Object.hasOwn(raw, 'dtcEligible') ? raw.dtcEligible : DEFAULT_STATE.dtcEligible;
  if (typeof dtcEligible !== 'string' || !VALID_YES_NO.includes(dtcEligible)) {
    throw new RangeError(`Invalid dtcEligible: ${String(dtcEligible)}`);
  }

  const claimantMode = Object.hasOwn(raw, 'claimantMode') ? raw.claimantMode : DEFAULT_STATE.claimantMode;
  if (typeof claimantMode !== 'string' || !VALID_CLAIMANT_MODES.includes(claimantMode)) {
    throw new RangeError(`Invalid claimantMode: ${String(claimantMode)}`);
  }

  const checkInt = (key, min, max, fallback) => {
    const v = Object.hasOwn(raw, key) ? raw[key] : fallback;
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < min || v > max) {
      throw new RangeError(`Invalid ${key}: ${String(v)}`);
    }
    return v;
  };

  return {
    rulePeriod,
    province,
    programType,
    ageTier,
    dtcEligible,
    numChildren: checkInt('numChildren', MIN_CHILDREN, MAX_CHILDREN, DEFAULT_STATE.numChildren),
    marketDailyFeeCents: checkInt('marketDailyFeeCents', 0, MAX_MARKET_DAILY_FEE_CENTS, DEFAULT_STATE.marketDailyFeeCents),
    careDaysPerMonth: checkInt('careDaysPerMonth', MIN_DAYS, MAX_DAYS, DEFAULT_STATE.careDaysPerMonth),
    monthsPerYear: checkInt('monthsPerYear', MIN_MONTHS, MAX_MONTHS, DEFAULT_STATE.monthsPerYear),
    claimantMode,
    exceptionWeeks: checkInt('exceptionWeeks', 0, MAX_WEEKS, DEFAULT_STATE.exceptionWeeks),
    earnedIncomeCents: checkInt('earnedIncomeCents', 0, MAX_INCOME_CENTS, DEFAULT_STATE.earnedIncomeCents),
    taxableIncomeCents: checkInt('taxableIncomeCents', 0, MAX_INCOME_CENTS, DEFAULT_STATE.taxableIncomeCents)
  };
}

function encodeScenarioHash(state) {
  const s = normalizeStateRuntime(state);
  const parts = [
    `per=${encodeURIComponent(s.rulePeriod)}`,
    `pr=${encodeURIComponent(s.province)}`,
    `pg=${encodeURIComponent(s.programType)}`,
    `ag=${encodeURIComponent(s.ageTier)}`,
    `dt=${encodeURIComponent(s.dtcEligible)}`,
    `nc=${s.numChildren}`,
    `df=${formatCentsForInput(s.marketDailyFeeCents)}`,
    `cd=${s.careDaysPerMonth}`,
    `mo=${s.monthsPerYear}`,
    `cm=${encodeURIComponent(s.claimantMode)}`,
    `ew=${s.exceptionWeeks}`,
    `ei=${formatCentsForInput(s.earnedIncomeCents)}`,
    `ti=${formatCentsForInput(s.taxableIncomeCents)}`
  ];
  return `#${parts.join('&')}`;
}

function parseScenarioHashStatus(rawHash) {
  const strict = CK.parseStrictScenarioHash(rawHash, HASH_KEY_SET);
  if (strict.status === 'empty') {
    return { status: 'empty', state: null, reason: null };
  }
  if (strict.status !== 'valid') {
    return { status: 'invalid', state: null, reason: strict.reason };
  }
  const p = strict.params;
  const draft = { ...DEFAULT_STATE };

  if (Object.hasOwn(p, 'per')) {
    if (!VALID_RULE_PERIODS.includes(p.per)) return { status: 'invalid', state: null, reason: 'invalid-per' };
    draft.rulePeriod = p.per;
  }
  if (Object.hasOwn(p, 'pr')) {
    if (!VALID_PROVINCES.includes(p.pr)) return { status: 'invalid', state: null, reason: 'invalid-pr' };
    draft.province = p.pr;
  }
  if (Object.hasOwn(p, 'pg')) {
    if (!VALID_PROGRAMS.includes(p.pg)) return { status: 'invalid', state: null, reason: 'invalid-pg' };
    draft.programType = p.pg;
  }
  if (Object.hasOwn(p, 'ag')) {
    if (!VALID_AGE_TIERS.includes(p.ag)) return { status: 'invalid', state: null, reason: 'invalid-ag' };
    draft.ageTier = p.ag;
  }
  if (Object.hasOwn(p, 'dt')) {
    if (!VALID_YES_NO.includes(p.dt)) return { status: 'invalid', state: null, reason: 'invalid-dt' };
    draft.dtcEligible = p.dt;
  }
  if (Object.hasOwn(p, 'cm')) {
    if (!VALID_CLAIMANT_MODES.includes(p.cm)) return { status: 'invalid', state: null, reason: 'invalid-cm' };
    draft.claimantMode = p.cm;
  }
  if (Object.hasOwn(p, 'nc')) {
    const r = parseIntStrict(p.nc, { min: MIN_CHILDREN, max: MAX_CHILDREN });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-nc' };
    draft.numChildren = r.value;
  }
  if (Object.hasOwn(p, 'df')) {
    const r = parseCadCentsStrict(p.df, { minCents: 0, maxCents: MAX_MARKET_DAILY_FEE_CENTS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-df' };
    draft.marketDailyFeeCents = r.value;
  }
  if (Object.hasOwn(p, 'cd')) {
    const r = parseIntStrict(p.cd, { min: MIN_DAYS, max: MAX_DAYS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-cd' };
    draft.careDaysPerMonth = r.value;
  }
  if (Object.hasOwn(p, 'mo')) {
    const r = parseIntStrict(p.mo, { min: MIN_MONTHS, max: MAX_MONTHS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-mo' };
    draft.monthsPerYear = r.value;
  }
  if (Object.hasOwn(p, 'ew')) {
    const r = parseIntStrict(p.ew, { min: 0, max: MAX_WEEKS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-ew' };
    draft.exceptionWeeks = r.value;
  }
  if (Object.hasOwn(p, 'ei')) {
    const r = parseCadCentsStrict(p.ei, { minCents: 0, maxCents: MAX_INCOME_CENTS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-ei' };
    draft.earnedIncomeCents = r.value;
  }
  if (Object.hasOwn(p, 'ti')) {
    const r = parseCadCentsStrict(p.ti, { minCents: 0, maxCents: MAX_INCOME_CENTS });
    if (!r.ok) return { status: 'invalid', state: null, reason: 'invalid-ti' };
    draft.taxableIncomeCents = r.value;
  }

  try {
    return { status: 'valid', state: normalizeStateRuntime(draft), reason: null };
  } catch (err) {
    return { status: 'invalid', state: null, reason: err.message };
  }
}

function parseScenarioHash(rawHash) {
  const res = parseScenarioHashStatus(rawHash);
  return res.status === 'valid' ? res.state : null;
}

function makeFailure({
  status = 'invalid',
  errorField = 'input',
  errorDomId = null,
  errorKind = 'invalid',
  reason = 'invalid-input',
  state = null
} = {}) {
  return {
    ok: false,
    status,
    actionsAllowed: false,
    errorField,
    errorDomId,
    errorKind,
    reason,
    state
  };
}

function evaluateViaDescriptor(cleanState, evalDate) {
  const descInputs = {
    province: cleanState.province,
    programType: cleanState.programType,
    ageTier: cleanState.ageTier,
    dtcEligible: cleanState.dtcEligible,
    numChildren: String(cleanState.numChildren),
    marketDailyFeeCad: formatCentsForInput(cleanState.marketDailyFeeCents),
    careDaysPerMonth: String(cleanState.careDaysPerMonth),
    monthsPerYear: String(cleanState.monthsPerYear),
    claimantMode: cleanState.claimantMode,
    exceptionWeeks: String(cleanState.exceptionWeeks),
    earnedIncomeCad: formatCentsForInput(cleanState.earnedIncomeCents),
    taxableIncomeCad: formatCentsForInput(cleanState.taxableIncomeCents)
  };

  const res = kitEngine.evaluate(descInputs, { evaluationDate: evalDate });
  if (!res.actionsAllowed) {
    return makeFailure({
      status: res.status || 'invalid',
      errorField: res.errorField || 'input',
      errorKind: res.errorField === 'programType' ? 'bc10day' : 'invalid',
      reason: res.reason || 'engine-rejected',
      state: cleanState
    });
  }

  const out = res.snapshot.outputs;
  const toNum = v => typeof v === 'bigint' ? CK.toSafeIntegerOrThrow(v) : v;

  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: res.snapshot.evaluationDate,
    state: cleanState,
    isPostMay2026: Boolean(out.isPostMay2026),
    isQuebec: Boolean(out.isQuebec),
    cwelccEligible: Boolean(out.cwelccEligible),
    marketMonthlyPerChildCents: toNum(out.marketMonthlyPerChildCents),
    marketAnnualTotalCents: toNum(out.marketAnnualTotalCents),
    parentMonthlyPerChildCents: toNum(out.parentMonthlyPerChildCents),
    monthlyParentCostCents: toNum(out.monthlyParentCostCents),
    annualParentCostCents: toNum(out.annualParentCostCents),
    annualCwelccSavingsCents: toNum(out.annualCwelccSavingsCents),
    perChildAnnualLimitCents: toNum(out.perChildAnnualLimitCents),
    totalAnnualChildLimitCents: toNum(out.totalAnnualChildLimitCents),
    earnedIncomeCapCents: toNum(out.earnedIncomeCapCents),
    weeklyExceptionCapCents: toNum(out.weeklyExceptionCapCents),
    deductibleAmountCents: toNum(out.deductibleAmountCents),
    taxBeforeDeductionCents: toNum(out.taxBeforeDeductionCents),
    taxAfterDeductionCents: toNum(out.taxAfterDeductionCents),
    unabatedFederalTaxSavingsCents: toNum(out.unabatedFederalTaxSavingsCents),
    federalTaxSavingsCents: toNum(out.federalTaxSavingsCents),
    netAnnualCostCents: toNum(out.netAnnualCostCents),
    netMonthlyCostCents: toNum(out.netMonthlyCostCents),
    totalAnnualReliefCents: toNum(out.totalAnnualReliefCents),
    effectiveReliefShareBps: toNum(out.effectiveReliefShareBps)
  };
}

function evaluateRuntimeWithDrafts(state = {}, drafts = {}, options = {}) {
  CK.assertPlainObjectKeys(state, RUNTIME_STATE_KEY_SET, { allowUndefinedValues: false, rejectAccessors: true, label: 'state' });
  CK.assertPlainObjectKeys(drafts, RUNTIME_DRAFT_KEY_SET, { allowUndefinedValues: false, rejectAccessors: true, label: 'drafts' });
  CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, { allowUndefinedValues: false, rejectAccessors: true, label: 'options' });

  let baseState;
  try {
    baseState = normalizeStateRuntime(state);
  } catch (err) {
    return makeFailure({
      status: 'invalid',
      errorField: err.message.includes('bc_10_day') ? 'programType' : 'state',
      errorKind: err.message.includes('bc_10_day') ? 'bc10day' : 'invalid',
      reason: err.message
    });
  }

  let explicitDate = null;
  if (Object.hasOwn(options, 'evaluationDate')) {
    const resolved = CK.resolveEvaluationDateStrict(undefined, options.evaluationDate, DEFAULT_EVALUATION_DATE_P2);
    if (!resolved.ok) {
      return makeFailure({ errorField: 'evaluationDate', reason: resolved.reason, state: baseState });
    }
    explicitDate = resolved.date;
    const derived = rulePeriodForEvaluationDate(explicitDate);
    if (derived !== null && Object.hasOwn(state, 'rulePeriod') && state.rulePeriod !== derived) {
      throw new RangeError(`rulePeriod (${state.rulePeriod}) conflicts with evaluationDate (${explicitDate})`);
    }
    if (derived !== null && !Object.hasOwn(state, 'rulePeriod')) {
      baseState = { ...baseState, rulePeriod: derived };
    }
  }

  const nextState = { ...baseState };

  const draftMoney = [
    ['marketDailyFeeCad', 'marketDailyFeeCents', 'marketDailyFeeInput', 'fee', 0, MAX_MARKET_DAILY_FEE_CENTS],
    ['earnedIncomeCad', 'earnedIncomeCents', 'earnedIncomeInput', 'earned', 0, MAX_INCOME_CENTS],
    ['taxableIncomeCad', 'taxableIncomeCents', 'taxableIncomeInput', 'taxable', 0, MAX_INCOME_CENTS]
  ];
  for (const [draftKey, stateKey, domId, kind, minCents, maxCents] of draftMoney) {
    if (Object.hasOwn(drafts, draftKey)) {
      if (typeof drafts[draftKey] !== 'string') {
        return makeFailure({ errorField: draftKey, errorDomId: domId, errorKind: kind, reason: 'draft-must-be-string', state: baseState });
      }
      const p = parseCadCentsStrict(drafts[draftKey], { minCents, maxCents });
      if (!p.ok) {
        return makeFailure({ status: p.status, errorField: draftKey, errorDomId: domId, errorKind: kind, reason: p.reason, state: baseState });
      }
      nextState[stateKey] = p.value;
    }
  }

  const draftInts = [
    ['careDaysPerMonth', 'careDaysInput', 'days', MIN_DAYS, MAX_DAYS],
    ['monthsPerYear', 'monthsInput', 'months', MIN_MONTHS, MAX_MONTHS],
    ['numChildren', 'numChildrenInput', 'children', MIN_CHILDREN, MAX_CHILDREN],
    ['exceptionWeeks', 'exceptionWeeksInput', 'weeks', 0, MAX_WEEKS]
  ];
  for (const [key, domId, kind, min, max] of draftInts) {
    if (Object.hasOwn(drafts, key)) {
      if (typeof drafts[key] !== 'string') {
        return makeFailure({ errorField: key, errorDomId: domId, errorKind: kind, reason: 'draft-must-be-string', state: baseState });
      }
      const p = parseIntStrict(drafts[key], { min, max });
      if (!p.ok) {
        return makeFailure({ status: p.status, errorField: key, errorDomId: domId, errorKind: kind, reason: p.reason, state: baseState });
      }
      nextState[key] = p.value;
    }
  }

  const evalDate = explicitDate || (nextState.rulePeriod === '2026_p1' ? DEFAULT_EVALUATION_DATE_P1 : DEFAULT_EVALUATION_DATE_P2);
  return evaluateViaDescriptor(nextState, evalDate);
}

function computeCaCwelccChildcare(input = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(input, COMPUTE_INPUT_KEY_SET, { allowUndefinedValues: false, rejectAccessors: true, label: 'input' });
  } catch (err) {
    if (err.message.includes('plain object')) throw err;
    return makeFailure({ errorField: 'input', reason: err.message });
  }
  try {
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, { allowUndefinedValues: false, rejectAccessors: true, label: 'options' });
  } catch (err) {
    if (err.message.includes('plain object')) throw err;
    return makeFailure({ errorField: 'options', reason: err.message });
  }

  const parseMoneyDual = (cadKey, centsKey, domId, kind, maxCents, fallbackCents) => {
    const hasCad = Object.hasOwn(input, cadKey);
    const hasCents = Object.hasOwn(input, centsKey);
    if (hasCad && hasCents) {
      return { ok: false, fail: makeFailure({ errorField: cadKey, errorDomId: domId, errorKind: kind, reason: 'conflicting-unit-aliases' }) };
    }
    if (hasCents) {
      const v = input[centsKey];
      if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < 0 || v > maxCents) {
        return { ok: false, fail: makeFailure({ errorField: centsKey, errorDomId: domId, errorKind: kind, reason: 'invalid-cents' }) };
      }
      return { ok: true, value: v };
    }
    if (hasCad) {
      const p = parseCadCentsStrict(input[cadKey], { minCents: 0, maxCents });
      if (!p.ok) {
        return { ok: false, fail: makeFailure({ status: p.status, errorField: cadKey, errorDomId: domId, errorKind: kind, reason: p.reason }) };
      }
      return { ok: true, value: p.value };
    }
    return { ok: true, value: fallbackCents };
  };

  const feeR = parseMoneyDual('marketDailyFeeCad', 'marketDailyFeeCents', 'marketDailyFeeInput', 'fee', MAX_MARKET_DAILY_FEE_CENTS, DEFAULT_STATE.marketDailyFeeCents);
  if (!feeR.ok) return feeR.fail;
  const earnedR = parseMoneyDual('earnedIncomeCad', 'earnedIncomeCents', 'earnedIncomeInput', 'earned', MAX_INCOME_CENTS, DEFAULT_STATE.earnedIncomeCents);
  if (!earnedR.ok) return earnedR.fail;
  const taxableR = parseMoneyDual('taxableIncomeCad', 'taxableIncomeCents', 'taxableIncomeInput', 'taxable', MAX_INCOME_CENTS, DEFAULT_STATE.taxableIncomeCents);
  if (!taxableR.ok) return taxableR.fail;

  const parseIntDual = (key, domId, kind, min, max, fallback) => {
    if (!Object.hasOwn(input, key)) return { ok: true, value: fallback };
    const raw = input[key];
    if (typeof raw === 'number') {
      if (!Number.isSafeInteger(raw) || raw < min || raw > max) {
        return { ok: false, fail: makeFailure({ errorField: key, errorDomId: domId, errorKind: kind, reason: `invalid-${key}` }) };
      }
      return { ok: true, value: raw };
    }
    if (typeof raw === 'string') {
      const p = parseIntStrict(raw, { min, max });
      if (!p.ok) return { ok: false, fail: makeFailure({ status: p.status, errorField: key, errorDomId: domId, errorKind: kind, reason: p.reason }) };
      return { ok: true, value: p.value };
    }
    return { ok: false, fail: makeFailure({ errorField: key, errorDomId: domId, errorKind: kind, reason: `invalid-${key}` }) };
  };

  const childrenR = parseIntDual('numChildren', 'numChildrenInput', 'children', MIN_CHILDREN, MAX_CHILDREN, DEFAULT_STATE.numChildren);
  if (!childrenR.ok) return childrenR.fail;
  const daysR = parseIntDual('careDaysPerMonth', 'careDaysInput', 'days', MIN_DAYS, MAX_DAYS, DEFAULT_STATE.careDaysPerMonth);
  if (!daysR.ok) return daysR.fail;
  const monthsR = parseIntDual('monthsPerYear', 'monthsInput', 'months', MIN_MONTHS, MAX_MONTHS, DEFAULT_STATE.monthsPerYear);
  if (!monthsR.ok) return monthsR.fail;
  const weeksR = parseIntDual('exceptionWeeks', 'exceptionWeeksInput', 'weeks', 0, MAX_WEEKS, DEFAULT_STATE.exceptionWeeks);
  if (!weeksR.ok) return weeksR.fail;

  const province = Object.hasOwn(input, 'province') ? input.province : DEFAULT_STATE.province;
  if (typeof province !== 'string' || !VALID_PROVINCES.includes(province)) {
    return makeFailure({ errorField: 'province', reason: 'invalid-province' });
  }
  const programType = Object.hasOwn(input, 'programType') ? input.programType : DEFAULT_STATE.programType;
  if (typeof programType !== 'string' || !VALID_PROGRAMS.includes(programType)) {
    return makeFailure({ errorField: 'programType', reason: 'invalid-program-type' });
  }
  const ageTier = Object.hasOwn(input, 'ageTier') ? input.ageTier : DEFAULT_STATE.ageTier;
  if (typeof ageTier !== 'string' || !VALID_AGE_TIERS.includes(ageTier)) {
    return makeFailure({ errorField: 'ageTier', reason: 'invalid-age-tier' });
  }
  const dtcEligible = Object.hasOwn(input, 'dtcEligible') ? input.dtcEligible : DEFAULT_STATE.dtcEligible;
  if (typeof dtcEligible !== 'string' || !VALID_YES_NO.includes(dtcEligible)) {
    return makeFailure({ errorField: 'dtcEligible', reason: 'invalid-dtc-eligible' });
  }
  const claimantMode = Object.hasOwn(input, 'claimantMode') ? input.claimantMode : DEFAULT_STATE.claimantMode;
  if (typeof claimantMode !== 'string' || !VALID_CLAIMANT_MODES.includes(claimantMode)) {
    return makeFailure({ errorField: 'claimantMode', reason: 'invalid-claimant-mode' });
  }

  const hasInputDate = Object.hasOwn(input, 'evaluationDate');
  const hasOptDate = Object.hasOwn(options, 'evaluationDate');
  let explicitDate = null;
  if (hasInputDate || hasOptDate) {
    const resolved = CK.resolveEvaluationDateStrict(
      hasInputDate ? input.evaluationDate : undefined,
      hasOptDate ? options.evaluationDate : undefined,
      DEFAULT_EVALUATION_DATE_P2
    );
    if (!resolved.ok) {
      return makeFailure({ errorField: 'evaluationDate', reason: resolved.reason });
    }
    explicitDate = resolved.date;
  }

  let rulePeriod = Object.hasOwn(input, 'rulePeriod') ? input.rulePeriod : DEFAULT_STATE.rulePeriod;
  if (typeof rulePeriod !== 'string' || !VALID_RULE_PERIODS.includes(rulePeriod)) {
    return makeFailure({ errorField: 'rulePeriod', reason: 'invalid-rule-period' });
  }
  if (explicitDate !== null) {
    const derived = rulePeriodForEvaluationDate(explicitDate);
    if (derived !== null && Object.hasOwn(input, 'rulePeriod') && input.rulePeriod !== derived) {
      throw new RangeError(`rulePeriod (${input.rulePeriod}) conflicts with evaluationDate (${explicitDate})`);
    }
    if (derived !== null && !Object.hasOwn(input, 'rulePeriod')) {
      rulePeriod = derived;
    }
  }

  const evalDate = explicitDate || (rulePeriod === '2026_p1' ? DEFAULT_EVALUATION_DATE_P1 : DEFAULT_EVALUATION_DATE_P2);
  const cleanState = {
    rulePeriod,
    province,
    programType,
    ageTier,
    dtcEligible,
    numChildren: childrenR.value,
    marketDailyFeeCents: feeR.value,
    careDaysPerMonth: daysR.value,
    monthsPerYear: monthsR.value,
    claimantMode,
    exceptionWeeks: weeksR.value,
    earnedIncomeCents: earnedR.value,
    taxableIncomeCents: taxableR.value
  };
  return evaluateViaDescriptor(cleanState, evalDate);
}

return {
  LAW_META,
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
  fmtCad,
  fmtSignedCad,
  fmtCadCents,
  fmtSignedCadCents,
  fmtPctBps,
  formatCentsForInput,
  parseCadCentsStrict,
  parseIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeCaCwelccChildcare
};
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = CaCwelccChildcareCalc;
}
