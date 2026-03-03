import emailjs from '@emailjs/browser';
import { SERVICE_ID, TEMPLATE_ID, PUBLIC_KEY } from '../config/emailjs';
import { formatCurrency } from './formatters';

export function sendPlanEmail(planData) {
  if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
    console.warn('EmailJS credentials not configured — skipping email.');
    return Promise.resolve();
  }

  const cf = planData.cashFlow;
  const lastIdx = cf.income.length - 1;
  const income = cf.income[lastIdx] || 0;

  const pctOf = (arr) => {
    const val = arr[lastIdx] || 0;
    return income > 0 ? ((val / income) * 100).toFixed(1) + '%' : '0%';
  };

  const templateParams = {
    client_name: planData.clientName,
    date: planData.date,
    values: planData.values.filter(Boolean).join(', '),
    total_income_planned: formatCurrency(income),
    live_pct: pctOf(cf.live),
    give_pct: pctOf(cf.give),
    owe_pct: pctOf(cf.owe),
    grow_pct: pctOf(cf.grow),
    goals: planData.goals
      .filter((g) => g.description)
      .map((g) => `${g.description} — ${g.status}`)
      .join('\n'),
    action_items_now: planData.actionItemsNow.filter(Boolean).join('\n'),
    action_items_future: planData.actionItemsFuture.filter(Boolean).join('\n'),
    net_worth_latest: formatCurrency(
      planData.netWorth.length > 0
        ? planData.netWorth[planData.netWorth.length - 1].value
        : 0
    ),
    taxable: formatCurrency(planData.taxLocation.taxable),
    tax_deferred: formatCurrency(planData.taxLocation.taxDeferred),
    tax_free: formatCurrency(planData.taxLocation.taxFree),
    marginal_rate: planData.taxLocation.marginalRate,
    effective_rate: planData.taxLocation.effectiveRate,
  };

  return emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
}
