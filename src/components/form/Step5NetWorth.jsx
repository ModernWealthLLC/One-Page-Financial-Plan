import NavButtons from './NavButtons';
import { formatCurrency } from '../../utils/formatters';

const MAX_ENTRIES = 30;

const ASSET_ACCOUNT_TYPES = ['Taxable', 'Tax-Deferred', 'Tax-Free'];
const LIABILITY_ACCOUNT_TYPES = [
  'Mortgage',
  'Auto Loan',
  'Student Loan',
  'Credit Card',
  'Other',
];

function parseVal(raw) {
  return Number(String(raw).replace(/[^0-9.-]/g, '')) || 0;
}

export default function Step5NetWorth({ data, update, onBack, onNext }) {
  const entries = data.netWorthEntries;

  function updateEntry(index, field, value) {
    const updated = entries.map((entry, i) => {
      if (i !== index) return entry;
      const newEntry = {
        ...entry,
        [field]: field === 'balance' ? parseVal(value) : value,
      };
      if (field === 'type') {
        newEntry.accountType =
          value === 'asset'
            ? ASSET_ACCOUNT_TYPES[0]
            : LIABILITY_ACCOUNT_TYPES[0];
      }
      return newEntry;
    });
    update('netWorthEntries', updated);
  }

  function addEntry() {
    if (entries.length >= MAX_ENTRIES) return;
    update('netWorthEntries', [
      ...entries,
      { type: 'asset', accountType: 'Taxable', balance: 0, name: '' },
    ]);
  }

  function removeEntry(index) {
    if (entries.length <= 1) return;
    update(
      'netWorthEntries',
      entries.filter((_, i) => i !== index)
    );
  }

  const totalAssets = entries
    .filter((e) => e.type === 'asset')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);
  const totalLiabilities = entries
    .filter((e) => e.type === 'liability')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);
  const currentNetWorth = totalAssets - totalLiabilities;

  return (
    <div>
      <h2 className="mb-2 font-display text-xl font-bold text-navy">
        Current Net Worth
      </h2>
      <p className="mb-5 text-xs text-gray-400">
        Add your assets and liabilities to calculate your current net worth.
      </p>

      {/* Summary */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="rounded-lg border border-gray-200 bg-mw-bg p-3 text-center">
          <p className="text-xs font-semibold uppercase text-gray-500">
            Total Assets
          </p>
          <p className="mt-1 text-lg font-bold text-green-700">
            {formatCurrency(totalAssets)}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-mw-bg p-3 text-center">
          <p className="text-xs font-semibold uppercase text-gray-500">
            Total Liabilities
          </p>
          <p className="mt-1 text-lg font-bold text-red-600">
            {formatCurrency(totalLiabilities)}
          </p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-mw-bg p-3 text-center">
          <p className="text-xs font-semibold uppercase text-gray-500">
            Current Net Worth
          </p>
          <p
            className={`mt-1 text-lg font-bold ${currentNetWorth >= 0 ? 'text-navy' : 'text-red-600'}`}
          >
            {formatCurrency(currentNetWorth)}
          </p>
        </div>
      </div>

      {/* Entry Rows */}
      <div className="space-y-3">
        {entries.map((entry, i) => {
          const accountTypes =
            entry.type === 'asset'
              ? ASSET_ACCOUNT_TYPES
              : LIABILITY_ACCOUNT_TYPES;
          return (
            <div
              key={i}
              className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-3 sm:flex-row sm:items-end"
            >
              <div className="w-full sm:flex-1">
                <label className="input-label">Name</label>
                <input
                  type="text"
                  value={entry.name || ''}
                  onChange={(e) => updateEntry(i, 'name', e.target.value)}
                  placeholder="e.g. Primary Residence"
                  className="input-field"
                />
              </div>
              <div className="w-full sm:w-32">
                <label className="input-label">Type</label>
                <select
                  value={entry.type}
                  onChange={(e) => updateEntry(i, 'type', e.target.value)}
                  className="input-field"
                >
                  <option value="asset">Asset</option>
                  <option value="liability">Liability</option>
                </select>
              </div>
              <div className="w-full sm:w-40">
                <label className="input-label">Account Type</label>
                <select
                  value={entry.accountType}
                  onChange={(e) =>
                    updateEntry(i, 'accountType', e.target.value)
                  }
                  className="input-field"
                >
                  {accountTypes.map((at) => (
                    <option key={at} value={at}>
                      {at}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex-1">
                <label className="input-label">Current Balance</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={entry.balance || ''}
                  onChange={(e) => updateEntry(i, 'balance', e.target.value)}
                  placeholder="$0"
                  className="input-field text-right"
                />
              </div>
              {entries.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeEntry(i)}
                  className="self-end pb-2 text-xs font-semibold text-red-500 hover:text-red-700 sm:pb-0"
                >
                  Remove
                </button>
              )}
            </div>
          );
        })}
      </div>

      {entries.length < MAX_ENTRIES && (
        <button
          type="button"
          onClick={addEntry}
          className="mt-3 text-sm font-semibold text-mw-blue hover:underline"
        >
          + Add Entry
        </button>
      )}

      <NavButtons onBack={onBack} onNext={onNext} />
    </div>
  );
}
