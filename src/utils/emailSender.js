import emailjs from '@emailjs/browser';
import { SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY } from '../config/emailjs';
import { formatCurrency } from './formatters';
import { calculateTaxRates } from './taxCalculator';

export function sendPlanEmail(planData) {
  if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
    console.warn('EmailJS credentials not configured — skipping email.');
    return Promise.resolve();
  }

  const cf = planData.cashFlow;

  const sumObj = (obj) =>
    Object.values(obj).reduce((s, v) => s + (Number(v) || 0), 0);
  const sumKeys = (obj, keys) =>
    keys.reduce((s, k) => s + (Number(obj[k]) || 0), 0);

  const DEBT_KEYS = ['mortgage', 'studentLoans', 'autoLoans', 'creditCards', 'otherDebt'];
  const TAX_KEYS = ['federalIncomeTax', 'stateIncomeTax', 'localIncomeTax', 'realEstateTaxes', 'otherTaxes'];

  const monthlyIncome = sumObj(cf.incomeBreakdown);
  const monthlyGive = sumObj(cf.giveBreakdown);
  const monthlyDebt = sumKeys(cf.oweBreakdown, DEBT_KEYS);
  const annualTaxes = sumKeys(cf.oweBreakdown, TAX_KEYS);
  const monthlyOwe = monthlyDebt + annualTaxes / 12;
  const monthlyGrow = sumObj(cf.growBreakdown);
  const monthlyLive = monthlyIncome - monthlyGive - monthlyOwe - monthlyGrow;

  const grossIncome = monthlyIncome * 12;

  const entries = planData.netWorthEntries || [];
  const totalAssets = entries
    .filter((e) => e.type === 'asset')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);
  const totalLiabilities = entries
    .filter((e) => e.type === 'liability')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);

  const taxable = entries
    .filter((e) => e.type === 'asset' && e.accountType === 'Taxable')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);
  const taxDeferred = entries
    .filter((e) => e.type === 'asset' && e.accountType === 'Tax-Deferred')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);
  const taxFree = entries
    .filter((e) => e.type === 'asset' && e.accountType === 'Tax-Free')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);

  const { marginalRate, effectiveRate } = calculateTaxRates(
    grossIncome,
    planData.taxLocation.filingStatus
  );

  const templateParams = {
    to_email: 'alan@modernwealthllc.com',
    client_name: planData.clientName,
    date: planData.date,
    values: planData.values.filter(Boolean).join(', '),
    gross_income: formatCurrency(grossIncome),
    live: formatCurrency(monthlyLive * 12),
    give: formatCurrency(monthlyGive * 12),
    owe: formatCurrency(monthlyDebt * 12 + annualTaxes),
    grow: formatCurrency(monthlyGrow * 12),
    goals: planData.goals
      .filter((g) => g.description)
      .map((g) => `${g.description} — ${g.status}`)
      .join('\n'),
    total_assets: formatCurrency(totalAssets),
    total_liabilities: formatCurrency(totalLiabilities),
    current_net_worth: formatCurrency(totalAssets - totalLiabilities),
    net_worth_detail: entries
      .filter((e) => Number(e.balance) > 0)
      .map((e) => {
        const name = e.name ? `${e.name} (${e.accountType})` : e.accountType;
        return `${e.type} - ${name}: ${formatCurrency(e.balance)}`;
      })
      .join('\n'),
    filing_status:
      planData.taxLocation.filingStatus === 'mfj'
        ? 'Married Filing Jointly'
        : 'Single',
    taxable: formatCurrency(taxable),
    tax_deferred: formatCurrency(taxDeferred),
    tax_free: formatCurrency(taxFree),
    marginal_rate: marginalRate,
    effective_rate: effectiveRate,
    asset_allocation: Object.entries(planData.assetAllocation)
      .filter(([, v]) => v > 0)
      .map(([k, v]) => `${k}: ${v}%`)
      .join(', '),
  };

  return emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
}
