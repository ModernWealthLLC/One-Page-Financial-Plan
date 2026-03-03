// 2025 IRS Federal Income Tax Brackets
const BRACKETS_SINGLE = [
  { min: 0, max: 11925, rate: 10 },
  { min: 11925, max: 48475, rate: 12 },
  { min: 48475, max: 103350, rate: 22 },
  { min: 103350, max: 197300, rate: 24 },
  { min: 197300, max: 250525, rate: 32 },
  { min: 250525, max: 626350, rate: 35 },
  { min: 626350, max: Infinity, rate: 37 },
];

const BRACKETS_MFJ = [
  { min: 0, max: 23850, rate: 10 },
  { min: 23850, max: 96950, rate: 12 },
  { min: 96950, max: 206700, rate: 22 },
  { min: 206700, max: 394600, rate: 24 },
  { min: 394600, max: 501050, rate: 32 },
  { min: 501050, max: 751600, rate: 35 },
  { min: 751600, max: Infinity, rate: 37 },
];

const STANDARD_DEDUCTION = { single: 15000, mfj: 30000 };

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
