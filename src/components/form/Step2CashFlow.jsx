import { useState } from 'react';
import NavButtons from './NavButtons';
import { formatCurrency } from '../../utils/formatters';

const INCOME_CATEGORIES = [
  { key: 'employment', label: 'Employment Income', hint: 'Salary, bonus, commission, etc.' },
  { key: 'selfEmployment', label: 'Self-Employment Income', hint: 'Business owner income, contractor income, side hustle, etc.' },
  { key: 'investment', label: 'Investment Income', hint: 'Dividends, capital gains, interest, etc.' },
  { key: 'realEstate', label: 'Real Estate Income', hint: 'Rental property income, short-term rental (Airbnb), etc.' },
  { key: 'retirement', label: 'Retirement Income', hint: 'Pension, IRA withdrawals, annuity payments, etc.' },
  { key: 'government', label: 'Government Benefits', hint: 'Social Security, Veterans benefits, etc.' },
  { key: 'otherIncome', label: 'Other Income', hint: 'Alimony, child support, trust distributions, etc.' },
];

const GIVE_CATEGORIES = [
  { key: 'giftsToFamily', label: 'Monthly Gifts to Family and Friends' },
  { key: 'charitableContributions', label: 'Monthly Charitable Contributions' },
];

const OWE_DEBT_CATEGORIES = [
  { key: 'mortgage', label: 'Mortgage' },
  { key: 'studentLoans', label: 'Student Loans' },
  { key: 'autoLoans', label: 'Auto Loans' },
  { key: 'creditCards', label: 'Credit Cards' },
  { key: 'otherDebt', label: 'Other Debt' },
];

const OWE_TAX_CATEGORIES = [
  { key: 'federalIncomeTax', label: 'Federal Income Tax' },
  { key: 'stateIncomeTax', label: 'State Income Tax' },
  { key: 'localIncomeTax', label: 'Local Income Tax' },
  { key: 'realEstateTaxes', label: 'Real Estate Taxes' },
  { key: 'otherTaxes', label: 'Other Taxes' },
];

const GROW_CATEGORIES = [
  { key: 'retirement401k', label: '401(k)/403(b)' },
  { key: 'rothIRA', label: 'Roth IRA' },
  { key: 'brokerage', label: 'Brokerage' },
  { key: 'savings529', label: '529 Plans' },
  { key: 'cashSavings', label: 'Cash Savings' },
];

function parseVal(raw) {
  return Number(String(raw).replace(/[^0-9.-]/g, '')) || 0;
}

function CurrencyInput({ value, onChange, label, hint, placeholder = '$0 /mo' }) {
  return (
    <div className="flex items-start gap-3 py-2">
      <div className="flex-1">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        {hint && <p className="text-xs text-gray-400">{hint}</p>}
      </div>
      <div className="w-36">
        <input
          type="text"
          inputMode="decimal"
          value={value || ''}
          onChange={(e) => onChange(parseVal(e.target.value))}
          placeholder={placeholder}
          className="w-full rounded-md border border-silver/50 px-2 py-1.5 text-right text-sm
                     focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
        />
      </div>
    </div>
  );
}

function Section({ title, open, onToggle, children, monthlyTotal }) {
  return (
    <div className="mt-4 rounded-lg border border-gray-200 bg-white">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <span className="text-sm font-bold text-navy">{title}</span>
        <div className="flex items-center gap-3">
          {monthlyTotal > 0 && (
            <span className="text-xs text-gray-400">
              {formatCurrency(monthlyTotal)}/mo
            </span>
          )}
          <span className="text-xs text-gray-400">{open ? '\u25BC' : '\u25B6'}</span>
        </div>
      </button>
      {open && <div className="border-t border-gray-100 px-4 pb-3">{children}</div>}
    </div>
  );
}

export default function Step2CashFlow({ data, update, onBack, onNext }) {
  const [incomeOpen, setIncomeOpen] = useState(true);
  const [giveOpen, setGiveOpen] = useState(true);
  const [oweOpen, setOweOpen] = useState(true);
  const [growOpen, setGrowOpen] = useState(true);

  const cf = data.cashFlow;

  function updateSubCategory(section, key, val) {
    const updated = {
      ...cf,
      [section]: { ...cf[section], [key]: val },
    };
    update('cashFlow', updated);
  }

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

  const annualIncome = monthlyIncome * 12;
  const annualLive = monthlyLive * 12;
  const annualGive = monthlyGive * 12;
  const annualOwe = monthlyDebt * 12 + annualTaxes;
  const annualGrow = monthlyGrow * 12;

  const pct = (annual) =>
    annualIncome > 0 ? Math.round((annual / annualIncome) * 100) + '%' : '—';

  return (
    <div>
      <h2 className="mb-1 font-display text-xl font-bold text-navy">
        Cash Flow Summary &mdash; {cf.year}
      </h2>
      <p className="mb-2 text-xs text-gray-400">
        Enter monthly amounts for income, giving, debt, and savings. Tax
        amounts are annual. Annual totals are calculated automatically.
      </p>

      <div className="mb-5 rounded-md border border-mw-blue/30 bg-mw-blue/5 px-4 py-3 text-sm text-mw-blue">
        Estimates are fine &mdash; you don&rsquo;t need to be absolutely
        precise.
      </div>

      {/* Summary Boxes */}
      <div className="grid grid-cols-5 gap-2">
        <div className="rounded-lg border border-gray-200 bg-navy p-2 text-center">
          <p className="text-[10px] font-semibold uppercase text-white/70">
            Gross Income
          </p>
          <p className="mt-0.5 text-sm font-bold text-white">
            {formatCurrency(annualIncome)}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-mw-bg p-2 text-center">
          <p className="text-[10px] font-semibold uppercase text-gray-500">Live</p>
          <p className={`mt-0.5 text-sm font-bold ${annualLive < 0 ? 'text-red-600' : 'text-navy'}`}>
            {formatCurrency(annualLive)}
          </p>
          <p className="text-[9px] text-gray-400">{pct(annualLive)}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-mw-bg p-2 text-center">
          <p className="text-[10px] font-semibold uppercase text-gray-500">Give</p>
          <p className="mt-0.5 text-sm font-bold text-navy">
            {formatCurrency(annualGive)}
          </p>
          <p className="text-[9px] text-gray-400">{pct(annualGive)}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-mw-bg p-2 text-center">
          <p className="text-[10px] font-semibold uppercase text-gray-500">Owe</p>
          <p className="mt-0.5 text-sm font-bold text-navy">
            {formatCurrency(annualOwe)}
          </p>
          <p className="text-[9px] text-gray-400">{pct(annualOwe)}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-mw-bg p-2 text-center">
          <p className="text-[10px] font-semibold uppercase text-gray-500">Grow</p>
          <p className="mt-0.5 text-sm font-bold text-navy">
            {formatCurrency(annualGrow)}
          </p>
          <p className="text-[9px] text-gray-400">{pct(annualGrow)}</p>
        </div>
      </div>
      <p className="mt-1 text-center text-[9px] text-gray-400">
        Live is automatically calculated: Gross Income &minus; Give &minus; Owe
        &minus; Grow
      </p>

      {/* Income Section */}
      <Section
        title="Gross Income"
        open={incomeOpen}
        onToggle={() => setIncomeOpen(!incomeOpen)}
        monthlyTotal={monthlyIncome}
      >
        {INCOME_CATEGORIES.map((cat) => (
          <CurrencyInput
            key={cat.key}
            label={cat.label}
            hint={cat.hint}
            value={cf.incomeBreakdown[cat.key]}
            onChange={(v) => updateSubCategory('incomeBreakdown', cat.key, v)}
          />
        ))}
      </Section>

      {/* Give Section */}
      <Section
        title="Give"
        open={giveOpen}
        onToggle={() => setGiveOpen(!giveOpen)}
        monthlyTotal={monthlyGive}
      >
        {GIVE_CATEGORIES.map((cat) => (
          <CurrencyInput
            key={cat.key}
            label={cat.label}
            value={cf.giveBreakdown[cat.key]}
            onChange={(v) => updateSubCategory('giveBreakdown', cat.key, v)}
          />
        ))}
      </Section>

      {/* Owe Section */}
      <Section
        title="Owe"
        open={oweOpen}
        onToggle={() => setOweOpen(!oweOpen)}
        monthlyTotal={monthlyOwe}
      >
        <p className="pb-1 pt-2 text-xs font-semibold text-gray-500">Debt Payments</p>
        {OWE_DEBT_CATEGORIES.map((cat) => (
          <CurrencyInput
            key={cat.key}
            label={cat.label}
            value={cf.oweBreakdown[cat.key]}
            onChange={(v) => updateSubCategory('oweBreakdown', cat.key, v)}
          />
        ))}
        <p className="pb-1 pt-3 text-xs font-semibold text-gray-500">Tax Payments (Annual)</p>
        {OWE_TAX_CATEGORIES.map((cat) => (
          <CurrencyInput
            key={cat.key}
            label={cat.label}
            value={cf.oweBreakdown[cat.key]}
            onChange={(v) => updateSubCategory('oweBreakdown', cat.key, v)}
            placeholder="$0 /yr"
          />
        ))}
      </Section>

      {/* Grow Section */}
      <Section
        title="Grow"
        open={growOpen}
        onToggle={() => setGrowOpen(!growOpen)}
        monthlyTotal={monthlyGrow}
      >
        {GROW_CATEGORIES.map((cat) => (
          <CurrencyInput
            key={cat.key}
            label={cat.label}
            value={cf.growBreakdown[cat.key]}
            onChange={(v) => updateSubCategory('growBreakdown', cat.key, v)}
          />
        ))}
      </Section>

      <NavButtons onBack={onBack} onNext={onNext} />
    </div>
  );
}
