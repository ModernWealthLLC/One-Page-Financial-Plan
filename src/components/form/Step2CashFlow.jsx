import { useState } from 'react';
import NavButtons from './NavButtons';

const MAIN_ROWS = [
  { key: 'income', label: 'Gross Income', bold: true },
  { key: 'live', label: 'Live' },
  { key: 'give', label: 'Give' },
  { key: 'owe', label: 'Owe' },
  { key: 'grow', label: 'Grow' },
];

const OWE_BREAKDOWN = [
  { key: 'mortgage', label: 'Mortgage' },
  { key: 'studentLoans', label: 'Student Loans' },
  { key: 'autoLoans', label: 'Auto Loans' },
  { key: 'creditCards', label: 'Credit Cards' },
  { key: 'otherDebt', label: 'Other Debt' },
];

const GROW_BREAKDOWN = [
  { key: 'retirement401k', label: '401(k)/403(b)' },
  { key: 'rothIRA', label: 'Roth IRA' },
  { key: 'brokerage', label: 'Brokerage' },
  { key: 'savings529', label: '529 Plans' },
  { key: 'otherSavings', label: 'Other Savings' },
];

function parseVal(raw) {
  return Number(String(raw).replace(/[^0-9.-]/g, '')) || 0;
}

function pct(amount, income) {
  if (!income) return '—';
  return Math.round((amount / income) * 100) + '%';
}

function CurrencyCell({ value, onChange }) {
  return (
    <input
      type="text"
      inputMode="decimal"
      value={value || ''}
      onChange={(e) => onChange(parseVal(e.target.value))}
      placeholder="0"
      className="w-full rounded border border-silver/50 px-2 py-1.5 text-right text-sm
                 focus:border-navy focus:outline-none focus:ring-1 focus:ring-navy"
    />
  );
}

export default function Step2CashFlow({ data, update, onBack, onNext }) {
  const [oweOpen, setOweOpen] = useState(false);
  const [growOpen, setGrowOpen] = useState(false);
  const cf = data.cashFlow;

  function updateField(field, colIdx, val) {
    const updated = { ...cf, [field]: [...cf[field]] };
    updated[field][colIdx] = val;
    update('cashFlow', updated);
  }

  function updateYearLabel(colIdx, label) {
    const updated = { ...cf, years: [...cf.years] };
    updated.years[colIdx] = label;
    update('cashFlow', updated);
  }

  function updateBreakdown(section, key, colIdx, val) {
    const updated = {
      ...cf,
      [section]: { ...cf[section], [key]: [...cf[section][key]] },
    };
    updated[section][key][colIdx] = val;
    update('cashFlow', updated);
  }

  // Check if Live+Give+Owe+Grow deviates from Income
  const warnings = [];
  for (let i = 0; i < 4; i++) {
    const inc = cf.income[i];
    if (inc > 0) {
      const sum = cf.live[i] + cf.give[i] + cf.owe[i] + cf.grow[i];
      const diff = Math.abs(sum - inc);
      if (diff / inc > 0.05) {
        warnings.push(`${cf.years[i]}: categories differ from income by ${Math.round((diff / inc) * 100)}%`);
      }
    }
  }

  return (
    <div>
      <h2 className="mb-4 font-display text-xl font-bold text-navy">
        Cash Flow Summary
      </h2>
      <p className="mb-4 text-xs text-gray-400">
        Enter dollar amounts for each year. Percentages are calculated automatically.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-navy">
              <th className="w-28 py-2 pr-2 text-left text-xs font-semibold text-navy">
                Category
              </th>
              {[0, 1, 2, 3].map((i) => (
                <th key={i} className="px-1 py-2 text-center">
                  <input
                    type="text"
                    value={cf.years[i]}
                    onChange={(e) => updateYearLabel(i, e.target.value)}
                    placeholder={`Year ${i + 1}`}
                    className="w-full border-b border-silver/50 bg-transparent text-center text-xs font-semibold
                               text-navy focus:border-navy focus:outline-none"
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MAIN_ROWS.map((row) => (
              <tr key={row.key} className="border-b border-gray-100">
                <td className={`py-2 pr-2 text-xs ${row.bold ? 'font-bold text-navy' : 'font-medium text-gray-600'}`}>
                  {row.label}
                </td>
                {[0, 1, 2, 3].map((i) => (
                  <td key={i} className="px-1 py-1">
                    <CurrencyCell
                      value={cf[row.key][i]}
                      onChange={(v) => updateField(row.key, i, v)}
                    />
                    {row.key !== 'income' && (
                      <div className="mt-0.5 text-right text-[10px] text-gray-400">
                        {pct(cf[row.key][i], cf.income[i])}
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {warnings.length > 0 && (
        <div className="mt-3 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
          {warnings.map((w, i) => (
            <p key={i}>{w}</p>
          ))}
        </div>
      )}

      {/* Owe Breakdown */}
      <button
        type="button"
        onClick={() => setOweOpen(!oweOpen)}
        className="mt-4 flex items-center gap-1 text-xs font-semibold text-mw-blue hover:underline"
      >
        {oweOpen ? '\u25BC' : '\u25B6'} Owe Breakdown (optional)
      </button>
      {oweOpen && (
        <div className="ml-4 mt-2 overflow-x-auto">
          <table className="w-full text-sm">
            <tbody>
              {OWE_BREAKDOWN.map((row) => (
                <tr key={row.key} className="border-b border-gray-50">
                  <td className="w-28 py-1 pr-2 text-xs text-gray-400">{row.label}</td>
                  {[0, 1, 2, 3].map((i) => (
                    <td key={i} className="px-1 py-1">
                      <CurrencyCell
                        value={cf.oweBreakdown?.[row.key]?.[i] || 0}
                        onChange={(v) => updateBreakdown('oweBreakdown', row.key, i, v)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Grow Breakdown */}
      <button
        type="button"
        onClick={() => setGrowOpen(!growOpen)}
        className="mt-4 flex items-center gap-1 text-xs font-semibold text-mw-blue hover:underline"
      >
        {growOpen ? '\u25BC' : '\u25B6'} Grow Breakdown (optional)
      </button>
      {growOpen && (
        <div className="ml-4 mt-2 overflow-x-auto">
          <table className="w-full text-sm">
            <tbody>
              {GROW_BREAKDOWN.map((row) => (
                <tr key={row.key} className="border-b border-gray-50">
                  <td className="w-28 py-1 pr-2 text-xs text-gray-400">{row.label}</td>
                  {[0, 1, 2, 3].map((i) => (
                    <td key={i} className="px-1 py-1">
                      <CurrencyCell
                        value={cf.growBreakdown?.[row.key]?.[i] || 0}
                        onChange={(v) => updateBreakdown('growBreakdown', row.key, i, v)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <NavButtons onBack={onBack} onNext={onNext} />
    </div>
  );
}
