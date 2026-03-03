// 2026 IRS Federal Income Tax Brackets (Revenue Procedure 2025-32)
const BRACKETS_SINGLE = [
  { min: 0, max: 12400, rate: 10 },
  { min: 12400, max: 50400, rate: 12 },
  { min: 50400, max: 105700, rate: 22 },
  { min: 105700, max: 201775, rate: 24 },
  { min: 201775, max: 256225, rate: 32 },
  { min: 256225, max: 640600, rate: 35 },
  { min: 640600, max: Infinity, rate: 37 },
];

const BRACKETS_MFJ = [
  { min: 0, max: 24800, rate: 10 },
  { min: 24800, max: 100800, rate: 12 },
  { min: 100800, max: 211400, rate: 22 },
  { min: 211400, max: 403550, rate: 24 },
  { min: 403550, max: 512450, rate: 32 },
  { min: 512450, max: 768700, rate: 35 },
  { min: 768700, max: Infinity, rate: 37 },
];

const STANDARD_DEDUCTION = { single: 16100, mfj: 32200 };

export function calculateTaxRates(grossIncome, filingStatus = 'single') {
  if (!grossIncome || grossIncome <= 0) {
    return { marginalRate: 0, effectiveRate: 0, totalTax: 0, taxableIncome: 0 };
  }

  const deduction = STANDARD_DEDUCTION[filingStatus] || STANDARD_DEDUCTION.single;
  const taxableIncome = Math.max(0, grossIncome - deduction);

  if (taxableIncome <= 0) {
    return { marginalRate: 0, effectiveRate: 0, totalTax: 0, taxableIncome: 0 };
  }

  const brackets = filingStatus === 'mfj' ? BRACKETS_MFJ : BRACKETS_SINGLE;
  let totalTax = 0;
  let marginalRate = 0;

  for (const bracket of brackets) {
    if (taxableIncome <= bracket.min) break;
    const taxableInBracket = Math.min(taxableIncome, bracket.max) - bracket.min;
    totalTax += taxableInBracket * (bracket.rate / 100);
    marginalRate = bracket.rate;
  }

  const effectiveRate = Math.round((totalTax / grossIncome) * 1000) / 10;

  return { marginalRate, effectiveRate, totalTax: Math.round(totalTax), taxableIncome };
}
