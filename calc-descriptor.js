'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ca-cwelcc-childcare",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CA",
    "jurisdiction": "CA-Federal",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Canada Revenue Agency (canada.ca — Income Tax Act s. 63, Form T778 Line 21400, Line 44000 Quebec Abatement, 2026 Federal Brackets & $16,452 BPA) & ESDC / 10 Provincial CWELCC Agreements (ON, QC, AB, BC, MB, SK, PE, NL, NB, NS)",
    "officialUrl": "https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/about-your-tax-return/tax-return/completing-a-tax-return/deductions-credits-expenses/line-21400-child-care-expenses.html",
    "checkedAt": "2026-12-30",
    "timeZone": "America/Toronto",
    "sources": [
      "CRA 2026 Federal Tax Brackets & Basic Personal Amount (canada.ca): 14.0% up to $58,523; 20.5% ($58,523–$117,045); 26.0% ($117,045–$181,440); 29.0% ($181,440–$258,482); 33.0% over $258,482. 2026 Federal BPA $16,452 ($2,303.28 non-refundable credit at 14.0%).",
      "CRA Form T778 Line 21400 (Income Tax Act s. 63): Per-child annual limits $8,000 (under 7), $5,000 (age 7–16 or 16+ infirm non-DTC), $11,000 (DTC-eligible any age); 2/3 of claiming taxpayer's earned income; Form T778 Part C weekly limits ($200 / $125 / $275 per week) for full-time school, infirmity, or prison higher-income spouse exception.",
      "CRA Line 44000 Refundable Quebec Abatement: 16.5% reduction of Basic Federal Tax (Line 42900) for Quebec residents (effective factor 0.835 on marginal federal tax savings when positive Basic Federal Tax remains).",
      "2026 Provincial CWELCC / Subsidized Parent Fees: ON $22/day cap (preserving lower fees, extended through at least 2027-06-30); QC $9.65/day reduced contribution (indexed 2026-01-01, ineligible for QC provincial refundable credit); AB flat $326.25/mo (>=100h/mo) / $230.00/mo (50–99h/mo); BC CCFRI group reductions ($900/$545/$320, $200/mo floor) & $10-a-Day ($200/mo FT, $10/day PT max $200); SK flat $217.50/mo (>=10d/mo) / $10/day (<10d); MB/PE/NL $10/day (MB & NL include eligible full-day school-age); NB dual-window ($21/$18 major cities Jan–Apr 2026 -> $19/$16 province-wide from 2026-05-01); NS daily flat reductions ($23.00/day infant, $18.25/day toddler/preschool)."
    ],
    "exclusions": [
      "Informational 2026 Canadian childcare & federal tax-deduction estimate only — does not replace an official CRA Notice of Assessment, Form T778 filing, or provincial childcare fee agreement.",
      "Excludes Territories (YT, NT, NU), provincial/territorial income tax brackets, provincial income-tested childcare subsidies (BC ACCB, ON CARE, NB low-income assistance, QC refundable credit for unsubsidized care), CRA Form T778 Part D monthly part-time school calculations, and Canada Child Benefit (CCB) clawback interactions."
    ],
    "assumptions": [
      "All monetary values are calculated 100% in exact integer Canadian cents (1 CAD = 100c, BigInt, zero floating-point) with HALF_UP rounding to the nearest cent.",
      "Alberta official flat fees ($326.25/mo for >=12 days/mo proxying 100+ hrs/mo; $230.00/mo for 6–11 days/mo proxying 50–99 hrs/mo; <6 days/mo pays market rate) and Saskatchewan flat fee ($217.50/mo for >=10 days/mo) are applied directly without min(market, flat) capping.",
      "Federal tax savings apply the 2026 Federal Basic Personal Amount ($16,452 × 14% = $2,303.28 credit) against progressive federal tax on taxableIncome before and after the Line 21400 deduction, applying the 16.5% Quebec Abatement (× 0.835) when province is QC.",
      "BC $10-a-Day ChildCareBC option (bc_10_day) is restricted to British Columbia via a cross-field guard."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ca-cwelcc-2026-p1",
      "from": "2026-01-01",
      "toExclusive": "2026-05-01",
      "paramsRef": "ca2026p1"
    },
    {
      "id": "ca-cwelcc-2026-p2",
      "from": "2026-05-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ca2026p2"
    }
  ],
  "format": {
    "currency": "CAD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "province",
      "type": "enum",
      "options": [
        "ON",
        "QC",
        "AB",
        "BC",
        "MB",
        "SK",
        "PE",
        "NL",
        "NB",
        "NS"
      ],
      "default": "ON",
      "privacy": "private",
      "required": true
    },
    {
      "id": "programType",
      "type": "enum",
      "options": [
        "cwelcc",
        "bc_10_day",
        "unsubsidized"
      ],
      "default": "cwelcc",
      "privacy": "private",
      "required": true
    },
    {
      "id": "ageTier",
      "type": "enum",
      "options": [
        "infant",
        "preschool",
        "kindergarten",
        "school_age"
      ],
      "default": "preschool",
      "privacy": "private",
      "required": true
    },
    {
      "id": "dtcEligible",
      "type": "enum",
      "options": [
        "no",
        "yes"
      ],
      "default": "no",
      "privacy": "private",
      "required": true
    },
    {
      "id": "numChildren",
      "type": "integer",
      "min": "1",
      "max": "6",
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "marketDailyFeeCad",
      "type": "money",
      "min": "0",
      "max": "50000",
      "default": "65.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "careDaysPerMonth",
      "type": "integer",
      "min": "1",
      "max": "23",
      "default": "21",
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthsPerYear",
      "type": "integer",
      "min": "1",
      "max": "12",
      "default": "12",
      "privacy": "private",
      "required": true
    },
    {
      "id": "claimantMode",
      "type": "enum",
      "options": [
        "lower_spouse_or_single",
        "higher_spouse_exception"
      ],
      "default": "lower_spouse_or_single",
      "privacy": "private",
      "required": true
    },
    {
      "id": "exceptionWeeks",
      "type": "integer",
      "min": "0",
      "max": "52",
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "earnedIncomeCad",
      "type": "money",
      "min": "0",
      "max": "200000000",
      "default": "62000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "taxableIncomeCad",
      "type": "money",
      "min": "0",
      "max": "200000000",
      "default": "62000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "on-cwelcc-62k",
      "kind": "synthetic",
      "values": {
        "province": "ON",
        "programType": "cwelcc",
        "ageTier": "preschool",
        "dtcEligible": "no",
        "numChildren": "1",
        "marketDailyFeeCad": "65.00",
        "careDaysPerMonth": "21",
        "monthsPerYear": "12",
        "claimantMode": "lower_spouse_or_single",
        "exceptionWeeks": "0",
        "earnedIncomeCad": "62000.00",
        "taxableIncomeCad": "62000.00"
      }
    },
    {
      "id": "qc-cpe-80k",
      "kind": "official",
      "values": {
        "province": "QC",
        "programType": "cwelcc",
        "ageTier": "infant",
        "dtcEligible": "no",
        "numChildren": "1",
        "marketDailyFeeCad": "55.00",
        "careDaysPerMonth": "21",
        "monthsPerYear": "12",
        "claimantMode": "lower_spouse_or_single",
        "exceptionWeeks": "0",
        "earnedIncomeCad": "80000.00",
        "taxableIncomeCad": "80000.00"
      }
    },
    {
      "id": "ab-flat-2kids",
      "kind": "official",
      "values": {
        "province": "AB",
        "programType": "cwelcc",
        "ageTier": "preschool",
        "dtcEligible": "no",
        "numChildren": "2",
        "marketDailyFeeCad": "60.00",
        "careDaysPerMonth": "21",
        "monthsPerYear": "12",
        "claimantMode": "lower_spouse_or_single",
        "exceptionWeeks": "0",
        "earnedIncomeCad": "55000.00",
        "taxableIncomeCad": "55000.00"
      }
    },
    {
      "id": "bc-ccfri-infant",
      "kind": "official",
      "values": {
        "province": "BC",
        "programType": "cwelcc",
        "ageTier": "infant",
        "dtcEligible": "no",
        "numChildren": "1",
        "marketDailyFeeCad": "65.00",
        "careDaysPerMonth": "21",
        "monthsPerYear": "12",
        "claimantMode": "lower_spouse_or_single",
        "exceptionWeeks": "0",
        "earnedIncomeCad": "125000.00",
        "taxableIncomeCad": "125000.00"
      }
    }
  ],
  "params": {
    "ca2026p1": {
      "isPostMay": "0",
      "maxMarketDailyFeeCents": "50000",
      "maxIncomeCents": "200000000",
      "minChildren": "1",
      "maxChildren": "6",
      "minDays": "1",
      "maxDays": "23",
      "minMonths": "1",
      "maxMonths": "12",
      "maxWeeks": "52",
      "onDailyCapCents": "2200",
      "qcDailyRateCents": "965",
      "abFullTimeMonthlyCents": "32625",
      "abPartTimeMonthlyCents": "23000",
      "abFullTimeMinDays": "12",
      "abPartTimeMinDays": "6",
      "bcFloorMonthlyCents": "20000",
      "bcFullTimeDays": "20",
      "bc10DayDailyCents": "1000",
      "bcCcfriMap": {
        "infant": "90000",
        "preschool": "54500",
        "kindergarten": "32000",
        "school_age": "0"
      },
      "flat10DailyCents": "1000",
      "skFullTimeMonthlyCents": "21750",
      "skFullTimeMinDays": "10",
      "nbDailyCapMap": {
        "infant": "2100",
        "preschool": "1800",
        "kindergarten": "1800",
        "school_age": "0"
      },
      "nsDailyReductionMap": {
        "infant": "2300",
        "preschool": "1825",
        "kindergarten": "1825",
        "school_age": "0"
      },
      "t778AnnualLimitMap": {
        "infant": "800000",
        "preschool": "800000",
        "kindergarten": "800000",
        "school_age": "500000"
      },
      "t778AnnualDtcCents": "1100000",
      "t778WeeklyLimitMap": {
        "infant": "20000",
        "preschool": "20000",
        "kindergarten": "20000",
        "school_age": "12500"
      },
      "t778WeeklyDtcCents": "27500",
      "bpaCreditCents": "230328",
      "bpaMaxCents": "1645200",
      "bpaDiffCents": "162300",
      "bpaPhaseStartCents": "18144000",
      "bpaPhaseEndCents": "25848200",
      "bpaPhaseSpanCents": "7704200",
      "bpaRateBps": "1400",
      "qcAbatementKeepNum": "835",
      "qcAbatementDen": "1000",
      "bpsDenom": "10000",
      "fedBrackets": [
        {
          "upTo": "5852300",
          "rateNum": "1400"
        },
        {
          "upTo": "11704500",
          "rateNum": "2050"
        },
        {
          "upTo": "18144000",
          "rateNum": "2600"
        },
        {
          "upTo": "25848200",
          "rateNum": "2900"
        },
        {
          "upTo": null,
          "rateNum": "3300"
        }
      ],
      "provinceCodeMap": {
        "ON": "1",
        "QC": "2",
        "AB": "3",
        "BC": "4",
        "MB": "5",
        "SK": "6",
        "PE": "7",
        "NL": "8",
        "NB": "9",
        "NS": "10"
      },
      "programCodeMap": {
        "cwelcc": "1",
        "bc_10_day": "2",
        "unsubsidized": "3"
      },
      "ageCodeMap": {
        "infant": "1",
        "preschool": "2",
        "kindergarten": "3",
        "school_age": "4"
      },
      "yesNoMap": {
        "no": "0",
        "yes": "1"
      },
      "claimantModeMap": {
        "lower_spouse_or_single": "0",
        "higher_spouse_exception": "1"
      }
    },
    "ca2026p2": {
      "isPostMay": "1",
      "maxMarketDailyFeeCents": "50000",
      "maxIncomeCents": "200000000",
      "minChildren": "1",
      "maxChildren": "6",
      "minDays": "1",
      "maxDays": "23",
      "minMonths": "1",
      "maxMonths": "12",
      "maxWeeks": "52",
      "onDailyCapCents": "2200",
      "qcDailyRateCents": "965",
      "abFullTimeMonthlyCents": "32625",
      "abPartTimeMonthlyCents": "23000",
      "abFullTimeMinDays": "12",
      "abPartTimeMinDays": "6",
      "bcFloorMonthlyCents": "20000",
      "bcFullTimeDays": "20",
      "bc10DayDailyCents": "1000",
      "bcCcfriMap": {
        "infant": "90000",
        "preschool": "54500",
        "kindergarten": "32000",
        "school_age": "0"
      },
      "flat10DailyCents": "1000",
      "skFullTimeMonthlyCents": "21750",
      "skFullTimeMinDays": "10",
      "nbDailyCapMap": {
        "infant": "1900",
        "preschool": "1600",
        "kindergarten": "1600",
        "school_age": "0"
      },
      "nsDailyReductionMap": {
        "infant": "2300",
        "preschool": "1825",
        "kindergarten": "1825",
        "school_age": "0"
      },
      "t778AnnualLimitMap": {
        "infant": "800000",
        "preschool": "800000",
        "kindergarten": "800000",
        "school_age": "500000"
      },
      "t778AnnualDtcCents": "1100000",
      "t778WeeklyLimitMap": {
        "infant": "20000",
        "preschool": "20000",
        "kindergarten": "20000",
        "school_age": "12500"
      },
      "t778WeeklyDtcCents": "27500",
      "bpaCreditCents": "230328",
      "bpaMaxCents": "1645200",
      "bpaDiffCents": "162300",
      "bpaPhaseStartCents": "18144000",
      "bpaPhaseEndCents": "25848200",
      "bpaPhaseSpanCents": "7704200",
      "bpaRateBps": "1400",
      "qcAbatementKeepNum": "835",
      "qcAbatementDen": "1000",
      "bpsDenom": "10000",
      "fedBrackets": [
        {
          "upTo": "5852300",
          "rateNum": "1400"
        },
        {
          "upTo": "11704500",
          "rateNum": "2050"
        },
        {
          "upTo": "18144000",
          "rateNum": "2600"
        },
        {
          "upTo": "25848200",
          "rateNum": "2900"
        },
        {
          "upTo": null,
          "rateNum": "3300"
        }
      ],
      "provinceCodeMap": {
        "ON": "1",
        "QC": "2",
        "AB": "3",
        "BC": "4",
        "MB": "5",
        "SK": "6",
        "PE": "7",
        "NL": "8",
        "NB": "9",
        "NS": "10"
      },
      "programCodeMap": {
        "cwelcc": "1",
        "bc_10_day": "2",
        "unsubsidized": "3"
      },
      "ageCodeMap": {
        "infant": "1",
        "preschool": "2",
        "kindergarten": "3",
        "school_age": "4"
      },
      "yesNoMap": {
        "no": "0",
        "yes": "1"
      },
      "claimantModeMap": {
        "lower_spouse_or_single": "0",
        "higher_spouse_exception": "1"
      }
    }
  },
  "nodes": [
    {
      "id": "checkedMarketDailyFeeCents",
      "op": "round.clamp",
      "args": [
        "$in.marketDailyFeeCad"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMarketDailyFeeCents",
      "errorField": "marketDailyFeeCad"
    },
    {
      "id": "checkedNumChildren",
      "op": "round.clamp",
      "args": [
        "$in.numChildren"
      ],
      "hardMin": "$p.minChildren",
      "hardMax": "$p.maxChildren",
      "errorField": "numChildren"
    },
    {
      "id": "checkedCareDays",
      "op": "round.clamp",
      "args": [
        "$in.careDaysPerMonth"
      ],
      "hardMin": "$p.minDays",
      "hardMax": "$p.maxDays",
      "errorField": "careDaysPerMonth"
    },
    {
      "id": "checkedMonths",
      "op": "round.clamp",
      "args": [
        "$in.monthsPerYear"
      ],
      "hardMin": "$p.minMonths",
      "hardMax": "$p.maxMonths",
      "errorField": "monthsPerYear"
    },
    {
      "id": "checkedExceptionWeeks",
      "op": "round.clamp",
      "args": [
        "$in.exceptionWeeks"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxWeeks",
      "errorField": "exceptionWeeks"
    },
    {
      "id": "checkedEarnedIncomeCents",
      "op": "round.clamp",
      "args": [
        "$in.earnedIncomeCad"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxIncomeCents",
      "errorField": "earnedIncomeCad"
    },
    {
      "id": "checkedTaxableIncomeCents",
      "op": "round.clamp",
      "args": [
        "$in.taxableIncomeCad"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxIncomeCents",
      "errorField": "taxableIncomeCad"
    },
    {
      "id": "provCode",
      "op": "lookup.exact",
      "args": [
        "$p.provinceCodeMap",
        "$in.province"
      ]
    },
    {
      "id": "progCode",
      "op": "lookup.exact",
      "args": [
        "$p.programCodeMap",
        "$in.programType"
      ]
    },
    {
      "id": "ageCode",
      "op": "lookup.exact",
      "args": [
        "$p.ageCodeMap",
        "$in.ageTier"
      ]
    },
    {
      "id": "dtcCode",
      "op": "lookup.exact",
      "args": [
        "$p.yesNoMap",
        "$in.dtcEligible"
      ]
    },
    {
      "id": "claimantCode",
      "op": "lookup.exact",
      "args": [
        "$p.claimantModeMap",
        "$in.claimantMode"
      ]
    },
    {
      "id": "isPostMay2026",
      "op": "logic.eq",
      "args": [
        "$p.isPostMay",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "isON",
      "op": "logic.eq",
      "args": [
        "$n.provCode",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "isQC",
      "op": "logic.eq",
      "args": [
        "$n.provCode",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "isAB",
      "op": "logic.eq",
      "args": [
        "$n.provCode",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "isBC",
      "op": "logic.eq",
      "args": [
        "$n.provCode",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "isMB",
      "op": "logic.eq",
      "args": [
        "$n.provCode",
        {
          "int": "5"
        }
      ]
    },
    {
      "id": "isSK",
      "op": "logic.eq",
      "args": [
        "$n.provCode",
        {
          "int": "6"
        }
      ]
    },
    {
      "id": "isPE",
      "op": "logic.eq",
      "args": [
        "$n.provCode",
        {
          "int": "7"
        }
      ]
    },
    {
      "id": "isNL",
      "op": "logic.eq",
      "args": [
        "$n.provCode",
        {
          "int": "8"
        }
      ]
    },
    {
      "id": "isNB",
      "op": "logic.eq",
      "args": [
        "$n.provCode",
        {
          "int": "9"
        }
      ]
    },
    {
      "id": "isNS",
      "op": "logic.eq",
      "args": [
        "$n.provCode",
        {
          "int": "10"
        }
      ]
    },
    {
      "id": "isBc10Day",
      "op": "logic.eq",
      "args": [
        "$n.progCode",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "isUnsubsidized",
      "op": "logic.eq",
      "args": [
        "$n.progCode",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "isSchoolAge",
      "op": "logic.eq",
      "args": [
        "$n.ageCode",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "isDtc",
      "op": "logic.eq",
      "args": [
        "$n.dtcCode",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "isHigherSpouseException",
      "op": "logic.eq",
      "args": [
        "$n.claimantCode",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "notBC",
      "op": "logic.not",
      "args": [
        "$n.isBC"
      ]
    },
    {
      "id": "invalidBc10Day",
      "op": "logic.and",
      "args": [
        "$n.isBc10Day",
        "$n.notBC"
      ]
    },
    {
      "id": "invalidBc10DayCode",
      "op": "logic.if",
      "args": [
        "$n.invalidBc10Day",
        {
          "int": "1"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "bc10DayGuard",
      "op": "round.clamp",
      "args": [
        "$n.invalidBc10DayCode"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "0"
      },
      "errorField": "programType"
    },
    {
      "id": "marketMonthlyPerChildCents",
      "op": "math.mul",
      "args": [
        "$n.checkedMarketDailyFeeCents",
        "$n.checkedCareDays"
      ]
    },
    {
      "id": "marketAnnualPerChildCents",
      "op": "math.mul",
      "args": [
        "$n.marketMonthlyPerChildCents",
        "$n.checkedMonths"
      ]
    },
    {
      "id": "marketAnnualTotalCents",
      "op": "math.mul",
      "args": [
        "$n.marketAnnualPerChildCents",
        "$n.checkedNumChildren"
      ]
    },
    {
      "id": "notUnsubsidized",
      "op": "logic.not",
      "args": [
        "$n.isUnsubsidized"
      ]
    },
    {
      "id": "notSchoolAge",
      "op": "logic.not",
      "args": [
        "$n.isSchoolAge"
      ]
    },
    {
      "id": "isMbOrNl",
      "op": "logic.or",
      "args": [
        "$n.isMB",
        "$n.isNL"
      ]
    },
    {
      "id": "ageEligibleForSubsidy",
      "op": "logic.or",
      "args": [
        "$n.notSchoolAge",
        "$n.isMbOrNl"
      ]
    },
    {
      "id": "cwelccEligible",
      "op": "logic.and",
      "args": [
        "$n.notUnsubsidized",
        "$n.ageEligibleForSubsidy"
      ]
    },
    {
      "id": "onDailyCents",
      "op": "math.min",
      "args": [
        "$n.checkedMarketDailyFeeCents",
        "$p.onDailyCapCents"
      ]
    },
    {
      "id": "onMonthlyCents",
      "op": "math.mul",
      "args": [
        "$n.onDailyCents",
        "$n.checkedCareDays"
      ]
    },
    {
      "id": "qcMonthlyCents",
      "op": "math.mul",
      "args": [
        "$p.qcDailyRateCents",
        "$n.checkedCareDays"
      ]
    },
    {
      "id": "abIsFullTime",
      "op": "logic.gte",
      "args": [
        "$n.checkedCareDays",
        "$p.abFullTimeMinDays"
      ]
    },
    {
      "id": "abIsPartTime",
      "op": "logic.gte",
      "args": [
        "$n.checkedCareDays",
        "$p.abPartTimeMinDays"
      ]
    },
    {
      "id": "abFtBi",
      "op": "math.add",
      "args": [
        "$p.abFullTimeMonthlyCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "abPtBi",
      "op": "math.add",
      "args": [
        "$p.abPartTimeMonthlyCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "abPtOrMarketCents",
      "op": "logic.if",
      "args": [
        "$n.abIsPartTime",
        "$n.abPtBi",
        "$n.marketMonthlyPerChildCents"
      ]
    },
    {
      "id": "abMonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.abIsFullTime",
        "$n.abFtBi",
        "$n.abPtOrMarketCents"
      ]
    },
    {
      "id": "bcCcfriBaseReductionCents",
      "op": "lookup.exact",
      "args": [
        "$p.bcCcfriMap",
        "$in.ageTier"
      ]
    },
    {
      "id": "bcEffectiveDays",
      "op": "math.min",
      "args": [
        "$n.checkedCareDays",
        "$p.bcFullTimeDays"
      ]
    },
    {
      "id": "bcCcfriReductionCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.bcCcfriBaseReductionCents",
        "$n.bcEffectiveDays",
        "$p.bcFullTimeDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bcProRatedFloorCents",
      "op": "math.mulDivRound",
      "args": [
        "$p.bcFloorMonthlyCents",
        "$n.bcEffectiveDays",
        "$p.bcFullTimeDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bcMarketAtOrBelowFloor",
      "op": "logic.lte",
      "args": [
        "$n.marketMonthlyPerChildCents",
        "$n.bcProRatedFloorCents"
      ]
    },
    {
      "id": "bcCcfriRawCents",
      "op": "math.sub",
      "args": [
        "$n.marketMonthlyPerChildCents",
        "$n.bcCcfriReductionCents"
      ]
    },
    {
      "id": "bcCcfriFlooredCents",
      "op": "math.max",
      "args": [
        "$n.bcProRatedFloorCents",
        "$n.bcCcfriRawCents"
      ]
    },
    {
      "id": "bcCcfriMonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.bcMarketAtOrBelowFloor",
        "$n.marketMonthlyPerChildCents",
        "$n.bcCcfriFlooredCents"
      ]
    },
    {
      "id": "bc10DayDailyTotalCents",
      "op": "math.mul",
      "args": [
        "$p.bc10DayDailyCents",
        "$n.checkedCareDays"
      ]
    },
    {
      "id": "bc10DayMonthlyCents",
      "op": "math.min",
      "args": [
        "$p.bcFloorMonthlyCents",
        "$n.bc10DayDailyTotalCents"
      ]
    },
    {
      "id": "bcMonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.isBc10Day",
        "$n.bc10DayMonthlyCents",
        "$n.bcCcfriMonthlyCents"
      ]
    },
    {
      "id": "flat10DailyCappedCents",
      "op": "math.min",
      "args": [
        "$n.checkedMarketDailyFeeCents",
        "$p.flat10DailyCents"
      ]
    },
    {
      "id": "flat10MonthlyCents",
      "op": "math.mul",
      "args": [
        "$n.flat10DailyCappedCents",
        "$n.checkedCareDays"
      ]
    },
    {
      "id": "skIsFullTime",
      "op": "logic.gte",
      "args": [
        "$n.checkedCareDays",
        "$p.skFullTimeMinDays"
      ]
    },
    {
      "id": "skPartTimeMonthlyCents",
      "op": "math.mul",
      "args": [
        "$p.flat10DailyCents",
        "$n.checkedCareDays"
      ]
    },
    {
      "id": "skFtBi",
      "op": "math.add",
      "args": [
        "$p.skFullTimeMonthlyCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "skMonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.skIsFullTime",
        "$n.skFtBi",
        "$n.skPartTimeMonthlyCents"
      ]
    },
    {
      "id": "nbDailyCapCents",
      "op": "lookup.exact",
      "args": [
        "$p.nbDailyCapMap",
        "$in.ageTier"
      ]
    },
    {
      "id": "nbDailyCents",
      "op": "math.min",
      "args": [
        "$n.checkedMarketDailyFeeCents",
        "$n.nbDailyCapCents"
      ]
    },
    {
      "id": "nbMonthlyCents",
      "op": "math.mul",
      "args": [
        "$n.nbDailyCents",
        "$n.checkedCareDays"
      ]
    },
    {
      "id": "nsDailyReductionCents",
      "op": "lookup.exact",
      "args": [
        "$p.nsDailyReductionMap",
        "$in.ageTier"
      ]
    },
    {
      "id": "nsDailyRawCents",
      "op": "math.sub",
      "args": [
        "$n.checkedMarketDailyFeeCents",
        "$n.nsDailyReductionCents"
      ]
    },
    {
      "id": "nsDailyCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.nsDailyRawCents"
      ]
    },
    {
      "id": "nsMonthlyCents",
      "op": "math.mul",
      "args": [
        "$n.nsDailyCents",
        "$n.checkedCareDays"
      ]
    },
    {
      "id": "isFlat10Prov",
      "op": "logic.or",
      "args": [
        "$n.isMB",
        "$n.isPE",
        "$n.isNL"
      ]
    },
    {
      "id": "provGroupA",
      "op": "logic.if",
      "args": [
        "$n.isON",
        "$n.onMonthlyCents",
        "$n.qcMonthlyCents"
      ]
    },
    {
      "id": "provGroupB",
      "op": "logic.if",
      "args": [
        "$n.isAB",
        "$n.abMonthlyCents",
        "$n.bcMonthlyCents"
      ]
    },
    {
      "id": "provGroupC",
      "op": "logic.if",
      "args": [
        "$n.isFlat10Prov",
        "$n.flat10MonthlyCents",
        "$n.skMonthlyCents"
      ]
    },
    {
      "id": "provGroupD",
      "op": "logic.if",
      "args": [
        "$n.isNB",
        "$n.nbMonthlyCents",
        "$n.nsMonthlyCents"
      ]
    },
    {
      "id": "isGroupA",
      "op": "logic.or",
      "args": [
        "$n.isON",
        "$n.isQC"
      ]
    },
    {
      "id": "isGroupAB",
      "op": "logic.or",
      "args": [
        "$n.isGroupA",
        "$n.isAB",
        "$n.isBC"
      ]
    },
    {
      "id": "isGroupC",
      "op": "logic.or",
      "args": [
        "$n.isFlat10Prov",
        "$n.isSK"
      ]
    },
    {
      "id": "provLeft",
      "op": "logic.if",
      "args": [
        "$n.isGroupA",
        "$n.provGroupA",
        "$n.provGroupB"
      ]
    },
    {
      "id": "provRight",
      "op": "logic.if",
      "args": [
        "$n.isGroupC",
        "$n.provGroupC",
        "$n.provGroupD"
      ]
    },
    {
      "id": "provSubsidizedMonthlyCents",
      "op": "logic.if",
      "args": [
        "$n.isGroupAB",
        "$n.provLeft",
        "$n.provRight"
      ]
    },
    {
      "id": "parentMonthlyPerChildCents",
      "op": "logic.if",
      "args": [
        "$n.cwelccEligible",
        "$n.provSubsidizedMonthlyCents",
        "$n.marketMonthlyPerChildCents"
      ]
    },
    {
      "id": "monthlyParentCostCents",
      "op": "math.mul",
      "args": [
        "$n.parentMonthlyPerChildCents",
        "$n.checkedNumChildren"
      ]
    },
    {
      "id": "annualParentCostCents",
      "op": "math.mul",
      "args": [
        "$n.monthlyParentCostCents",
        "$n.checkedMonths"
      ]
    },
    {
      "id": "cwelccSavingsRawCents",
      "op": "math.sub",
      "args": [
        "$n.marketAnnualTotalCents",
        "$n.annualParentCostCents"
      ]
    },
    {
      "id": "annualCwelccSavingsCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.cwelccSavingsRawCents"
      ]
    },
    {
      "id": "t778BaseAnnualCents",
      "op": "lookup.exact",
      "args": [
        "$p.t778AnnualLimitMap",
        "$in.ageTier"
      ]
    },
    {
      "id": "perChildAnnualLimitCents",
      "op": "logic.if",
      "args": [
        "$n.isDtc",
        "$p.t778AnnualDtcCents",
        "$n.t778BaseAnnualCents"
      ]
    },
    {
      "id": "totalAnnualChildLimitCents",
      "op": "math.mul",
      "args": [
        "$n.perChildAnnualLimitCents",
        "$n.checkedNumChildren"
      ]
    },
    {
      "id": "earnedIncomeCapCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedEarnedIncomeCents",
        {
          "int": "2"
        },
        {
          "int": "3"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "t778BaseWeeklyCents",
      "op": "lookup.exact",
      "args": [
        "$p.t778WeeklyLimitMap",
        "$in.ageTier"
      ]
    },
    {
      "id": "perChildWeeklyLimitCents",
      "op": "logic.if",
      "args": [
        "$n.isDtc",
        "$p.t778WeeklyDtcCents",
        "$n.t778BaseWeeklyCents"
      ]
    },
    {
      "id": "weeklyPerAllChildrenCents",
      "op": "math.mul",
      "args": [
        "$n.perChildWeeklyLimitCents",
        "$n.checkedNumChildren"
      ]
    },
    {
      "id": "weeklyExceptionCapRawCents",
      "op": "math.mul",
      "args": [
        "$n.weeklyPerAllChildrenCents",
        "$n.checkedExceptionWeeks"
      ]
    },
    {
      "id": "weeklyExceptionCapCents",
      "op": "logic.if",
      "args": [
        "$n.isHigherSpouseException",
        "$n.weeklyExceptionCapRawCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "deductBaseMinCents",
      "op": "agg.min",
      "args": [
        "$n.annualParentCostCents",
        "$n.totalAnnualChildLimitCents",
        "$n.earnedIncomeCapCents"
      ]
    },
    {
      "id": "deductExcMinCents",
      "op": "math.min",
      "args": [
        "$n.deductBaseMinCents",
        "$n.weeklyExceptionCapRawCents"
      ]
    },
    {
      "id": "deductibleAmountCents",
      "op": "logic.if",
      "args": [
        "$n.isHigherSpouseException",
        "$n.deductExcMinCents",
        "$n.deductBaseMinCents"
      ]
    },
    {
      "id": "grossFedTaxBeforeCents",
      "op": "tier.progressive",
      "args": [
        "$n.checkedTaxableIncomeCents",
        "$p.fedBrackets"
      ],
      "rateDenominator": "10000",
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "bpaBeforeCappedInc",
      "op": "math.min",
      "args": [
        "$n.checkedTaxableIncomeCents",
        "$p.bpaPhaseEndCents"
      ]
    },
    {
      "id": "bpaBeforeExcessRaw",
      "op": "math.sub",
      "args": [
        "$n.bpaBeforeCappedInc",
        "$p.bpaPhaseStartCents"
      ]
    },
    {
      "id": "bpaBeforeExcess",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.bpaBeforeExcessRaw"
      ]
    },
    {
      "id": "bpaBeforeReduction",
      "op": "math.mulDivRound",
      "args": [
        "$n.bpaBeforeExcess",
        "$p.bpaDiffCents",
        "$p.bpaPhaseSpanCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bpaBeforeAmt",
      "op": "math.sub",
      "args": [
        "$p.bpaMaxCents",
        "$n.bpaBeforeReduction"
      ]
    },
    {
      "id": "bpaBeforeCreditCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.bpaBeforeAmt",
        "$p.bpaRateBps",
        "$p.bpsDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "basicFedTaxBeforeRawCents",
      "op": "math.sub",
      "args": [
        "$n.grossFedTaxBeforeCents",
        "$n.bpaBeforeCreditCents"
      ]
    },
    {
      "id": "taxBeforeDeductionCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.basicFedTaxBeforeRawCents"
      ]
    },
    {
      "id": "taxableAfterRawCents",
      "op": "math.sub",
      "args": [
        "$n.checkedTaxableIncomeCents",
        "$n.deductibleAmountCents"
      ]
    },
    {
      "id": "taxableAfterCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.taxableAfterRawCents"
      ]
    },
    {
      "id": "grossFedTaxAfterCents",
      "op": "tier.progressive",
      "args": [
        "$n.taxableAfterCents",
        "$p.fedBrackets"
      ],
      "rateDenominator": "10000",
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "bpaAfterClampedInc",
      "op": "round.clamp",
      "args": [
        "$n.taxableAfterCents"
      ],
      "clampMin": "$p.bpaPhaseStartCents",
      "clampMax": "$p.bpaPhaseEndCents"
    },
    {
      "id": "bpaAfterExcess",
      "op": "math.sub",
      "args": [
        "$n.bpaAfterClampedInc",
        "$p.bpaPhaseStartCents"
      ]
    },
    {
      "id": "bpaAfterReduction",
      "op": "math.mulDivRound",
      "args": [
        "$n.bpaAfterExcess",
        "$p.bpaDiffCents",
        "$p.bpaPhaseSpanCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "bpaAfterAmt",
      "op": "math.sub",
      "args": [
        "$p.bpaMaxCents",
        "$n.bpaAfterReduction"
      ]
    },
    {
      "id": "bpaAfterCreditCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.bpaAfterAmt",
        "$p.bpaRateBps",
        "$p.bpsDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "basicFedTaxAfterRawCents",
      "op": "math.sub",
      "args": [
        "$n.grossFedTaxAfterCents",
        "$n.bpaAfterCreditCents"
      ]
    },
    {
      "id": "taxAfterDeductionCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.basicFedTaxAfterRawCents"
      ]
    },
    {
      "id": "unabatedFederalTaxSavingsCents",
      "op": "math.sub",
      "args": [
        "$n.taxBeforeDeductionCents",
        "$n.taxAfterDeductionCents"
      ]
    },
    {
      "id": "qcAbatedFederalTaxSavingsCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.unabatedFederalTaxSavingsCents",
        "$p.qcAbatementKeepNum",
        "$p.qcAbatementDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "federalTaxSavingsCents",
      "op": "logic.if",
      "args": [
        "$n.isQC",
        "$n.qcAbatedFederalTaxSavingsCents",
        "$n.unabatedFederalTaxSavingsCents"
      ]
    },
    {
      "id": "netAnnualCostCents",
      "op": "math.sub",
      "args": [
        "$n.annualParentCostCents",
        "$n.federalTaxSavingsCents"
      ],
      "requires": [
        "$n.bc10DayGuard"
      ]
    },
    {
      "id": "netMonthlyCostCents",
      "op": "math.divRound",
      "args": [
        "$n.netAnnualCostCents",
        "$n.checkedMonths"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalAnnualReliefCents",
      "op": "math.add",
      "args": [
        "$n.annualCwelccSavingsCents",
        "$n.federalTaxSavingsCents"
      ]
    },
    {
      "id": "hasPositiveMarket",
      "op": "logic.gt",
      "args": [
        "$n.marketAnnualTotalCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeMarketDenomCents",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveMarket",
        "$n.marketAnnualTotalCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "effectiveReliefShareRawBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.totalAnnualReliefCents",
        "$p.bpsDenom",
        "$n.safeMarketDenomCents"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "effectiveReliefShareClampedBps",
      "op": "math.min",
      "args": [
        "$p.bpsDenom",
        "$n.effectiveReliefShareRawBps"
      ]
    },
    {
      "id": "effectiveReliefShareBps",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveMarket",
        "$n.effectiveReliefShareClampedBps",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "isPostMay2026",
      "ref": "$n.isPostMay2026",
      "type": "boolean"
    },
    {
      "id": "isQuebec",
      "ref": "$n.isQC",
      "type": "boolean"
    },
    {
      "id": "cwelccEligible",
      "ref": "$n.cwelccEligible",
      "type": "boolean"
    },
    {
      "id": "marketMonthlyPerChildCents",
      "ref": "$n.marketMonthlyPerChildCents",
      "type": "money"
    },
    {
      "id": "marketAnnualTotalCents",
      "ref": "$n.marketAnnualTotalCents",
      "type": "money"
    },
    {
      "id": "parentMonthlyPerChildCents",
      "ref": "$n.parentMonthlyPerChildCents",
      "type": "money"
    },
    {
      "id": "monthlyParentCostCents",
      "ref": "$n.monthlyParentCostCents",
      "type": "money"
    },
    {
      "id": "annualParentCostCents",
      "ref": "$n.annualParentCostCents",
      "type": "money"
    },
    {
      "id": "annualCwelccSavingsCents",
      "ref": "$n.annualCwelccSavingsCents",
      "type": "money"
    },
    {
      "id": "perChildAnnualLimitCents",
      "ref": "$n.perChildAnnualLimitCents",
      "type": "money"
    },
    {
      "id": "totalAnnualChildLimitCents",
      "ref": "$n.totalAnnualChildLimitCents",
      "type": "money"
    },
    {
      "id": "earnedIncomeCapCents",
      "ref": "$n.earnedIncomeCapCents",
      "type": "money"
    },
    {
      "id": "weeklyExceptionCapCents",
      "ref": "$n.weeklyExceptionCapCents",
      "type": "money"
    },
    {
      "id": "deductibleAmountCents",
      "ref": "$n.deductibleAmountCents",
      "type": "money"
    },
    {
      "id": "taxBeforeDeductionCents",
      "ref": "$n.taxBeforeDeductionCents",
      "type": "money"
    },
    {
      "id": "taxAfterDeductionCents",
      "ref": "$n.taxAfterDeductionCents",
      "type": "money"
    },
    {
      "id": "unabatedFederalTaxSavingsCents",
      "ref": "$n.unabatedFederalTaxSavingsCents",
      "type": "money"
    },
    {
      "id": "federalTaxSavingsCents",
      "ref": "$n.federalTaxSavingsCents",
      "type": "money"
    },
    {
      "id": "netAnnualCostCents",
      "ref": "$n.netAnnualCostCents",
      "type": "money"
    },
    {
      "id": "netMonthlyCostCents",
      "ref": "$n.netMonthlyCostCents",
      "type": "money"
    },
    {
      "id": "totalAnnualReliefCents",
      "ref": "$n.totalAnnualReliefCents",
      "type": "money"
    },
    {
      "id": "effectiveReliefShareBps",
      "ref": "$n.effectiveReliefShareBps",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "netAnnualCostCents",
          "annualParentCostCents",
          "annualCwelccSavingsCents",
          "federalTaxSavingsCents"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "CA-CWELCC-01-ON-DEFAULT-62K-STRADDLE",
      "CA-CWELCC-02-ON-LOW-MARKET-18-PRESERVED",
      "CA-CWELCC-03-QC-965-ABATEMENT-80K",
      "CA-CWELCC-04-AB-FLAT-32625-2KIDS-BPA-ZERO",
      "CA-CWELCC-05-AB-FLAT-32625-55K",
      "CA-CWELCC-06-AB-PARTTIME-230-8DAYS",
      "CA-CWELCC-07-AB-UNDER50H-5DAYS-MARKET",
      "CA-CWELCC-08-AB-LOW-MARKET-FLAT-NOT-CAPPED",
      "CA-CWELCC-09-BC-CCFRI-INFANT-FLOOR-200",
      "CA-CWELCC-10-BC-CCFRI-INFANT-ABOVE-FLOOR",
      "CA-CWELCC-11-BC-CCFRI-PRESCHOOL-545",
      "CA-CWELCC-12-BC-CCFRI-KINDER-320",
      "CA-CWELCC-13-BC-10DAY-FULLTIME-200",
      "CA-CWELCC-14-BC-10DAY-PARTTIME-12DAYS-120",
      "CA-CWELCC-15-MB-10DAY-PRESCHOOL",
      "CA-CWELCC-16-MB-10DAY-SCHOOLAGE-ELIGIBLE",
      "CA-CWELCC-17-NL-10DAY-SCHOOLAGE-ELIGIBLE",
      "CA-CWELCC-18-PE-10DAY-INFANT",
      "CA-CWELCC-19-SK-FLAT-21750-10DAYS",
      "CA-CWELCC-20-SK-DAILY-10-9DAYS",
      "CA-CWELCC-21-NB-PRE-MAY-21-INFANT",
      "CA-CWELCC-22-NB-POST-MAY-19-INFANT",
      "CA-CWELCC-23-NB-POST-MAY-16-PRESCHOOL",
      "CA-CWELCC-24-NS-DAILY-REDUCTION-23-INFANT",
      "CA-CWELCC-25-NS-DAILY-REDUCTION-1825-PRESCHOOL",
      "CA-CWELCC-26-UNSUBSIDIZED-DTC-PARTC-36WKS",
      "CA-CWELCC-27-SEPARATE-EARNED-VS-TAXABLE",
      "CA-CWELCC-28-BPA-STRADDLE-18000",
      "CA-CWELCC-29-BPA-PHASEDOWN-220K",
      "CA-CWELCC-30-BC-CCFRI-PARTTIME-10DAYS"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
