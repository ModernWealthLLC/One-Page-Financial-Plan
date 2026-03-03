import { formatCurrency } from '../../utils/formatters';
import { calculateTaxRates } from '../../utils/taxCalculator';

export default function Step6TaxLocation({ data, update, onBack, onSubmit }) {
  const tl = data.taxLocation;
  const entries = data.netWorthEntries || [];
  const cf = data.cashFlow;

  // Compute gross income (annual)
  const grossIncome =
    Object.values(cf.incomeBreakdown).reduce(
      (s, v) => s + (Number(v) || 0),
      0
    ) * 12;

  // Compute asset location from net worth entries
  const taxable = entries
    .filter((e) => e.type === 'asset' && e.accountType === 'Taxable')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);
  const taxDeferred = entries
    .filter((e) => e.type === 'asset' && e.accountType === 'Tax-Deferred')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);
  const taxFree = entries
    .filter((e) => e.type === 'asset' && e.accountType === 'Tax-Free')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);
  const totalInvestable = taxable + taxDeferred + taxFree;

  // Compute tax rates
  const { marginalRate, effectiveRate } = calculateTaxRates(
    grossIncome,
    tl.filingStatus
  );

  function handleFilingStatusChange(value) {
    update('taxLocation', { ...tl, filingStatus: value });
  }

  return (
    <div>
      <h2 className="mb-2 font-display text-xl font-bold text-navy">
        Tax &amp; Asset Location
      </h2>

      <div className="mb-5 rounded-md border border-mw-blue/30 bg-mw-blue/5 px-4 py-3 text-sm text-mw-blue">
        These values were automatically calculated based on the information you
        provided on previous pages.
      </div>

      {/* Filing Status - the ONLY user input */}
      <div className="mb-6">
        <label className="input-label">Tax Filing Status</label>
        <select
          value={tl.filingStatus}
          onChange={(e) => handleFilingStatusChange(e.target.value)}
          className="input-field w-full sm:w-64"
        >
          <option value="single">Single</option>
          <option value="mfj">Married Filing Jointly</option>
        </select>
      </div>

      {/* Auto-calculated Asset Location */}
      <h3 className="mb-3 text-sm font-bold text-navy">Asset Location</h3>
      <div className="mb-2 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Taxable', value: taxable },
          { label: 'Tax-Deferred', value: taxDeferred },
          { label: 'Tax-Free', value: taxFree },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="rounded-lg border border-gray-200 bg-mw-bg p-4 text-center"
          >
            <p className="text-xs font-semibold uppercase text-gray-500">
              {label}
            </p>
            <p className="mt-1 text-lg font-bold text-navy">
              {formatCurrency(value)}
            </p>
            <p className="text-xs text-gray-400">
              {totalInvestable > 0
                ? Math.round((value / totalInvestable) * 100)
                : 0}
              % of total
            </p>
          </div>
        ))}
      </div>
      <p className="mb-6 text-xs italic text-gray-400">
        Asset location values are based on your net worth entries from the
        previous step.
      </p>

      {/* Auto-calculated Tax Rates */}
      <h3 className="mb-3 text-sm font-bold text-navy">Tax Rates</h3>
      <div className="mb-2 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-gray-200 bg-mw-bg p-4 text-center">
          <p className="text-xs font-semibold uppercase text-gray-500">
            Marginal Federal Tax Rate
          </p>
          <p className="mt-1 text-2xl font-bold text-navy">{marginalRate}%</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-mw-bg p-4 text-center">
          <p className="text-xs font-semibold uppercase text-gray-500">
            Effective Tax Rate
          </p>
          <p className="mt-1 text-2xl font-bold text-navy">{effectiveRate}%</p>
        </div>
      </div>
      <p className="mb-6 text-xs italic text-gray-400">
        Tax rates are estimated using 2025 IRS federal tax brackets, your gross
        income of {formatCurrency(grossIncome)}, and filing status of &ldquo;
        {tl.filingStatus === 'mfj' ? 'Married Filing Jointly' : 'Single'}
        &rdquo;. Standard deduction applied.
      </p>

      {/* Navigation: Back + Submit */}
      <div className="mt-8 flex items-center gap-4">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="btn-nav border border-silver text-navy hover:bg-gray-50"
          >
            &larr; Back
          </button>
        )}
        <div className="flex-1" />
        <button type="button" onClick={onSubmit} className="btn-primary">
          Submit My Financial Information &rarr;
        </button>
      </div>
    </div>
  );
}
