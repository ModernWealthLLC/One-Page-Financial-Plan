import NavButtons from './NavButtons';

const MARGINAL_RATES = ['10', '12', '22', '24', '32', '35', '37'];

function parseVal(raw) {
  return Number(String(raw).replace(/[^0-9.-]/g, '')) || 0;
}

export default function Step6TaxLocation({ data, update, onBack, onNext }) {
  const tl = data.taxLocation;

  function handleChange(key, value) {
    update('taxLocation', { ...tl, [key]: value });
  }

  function handleDollarChange(key, raw) {
    update('taxLocation', { ...tl, [key]: parseVal(raw) });
  }

  return (
    <div>
      <h2 className="mb-2 font-display text-xl font-bold text-navy">
        Tax &amp; Asset Location
      </h2>
      <p className="mb-5 text-xs text-gray-400">
        Enter account balances by tax treatment and your current tax rates.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="input-label">Taxable</label>
          <input
            type="text"
            inputMode="decimal"
            value={tl.taxable || ''}
            onChange={(e) => handleDollarChange('taxable', e.target.value)}
            placeholder="$0"
            className="input-field text-right"
          />
        </div>
        <div>
          <label className="input-label">Tax-Deferred</label>
          <input
            type="text"
            inputMode="decimal"
            value={tl.taxDeferred || ''}
            onChange={(e) => handleDollarChange('taxDeferred', e.target.value)}
            placeholder="$0"
            className="input-field text-right"
          />
        </div>
        <div>
          <label className="input-label">Tax-Free</label>
          <input
            type="text"
            inputMode="decimal"
            value={tl.taxFree || ''}
            onChange={(e) => handleDollarChange('taxFree', e.target.value)}
            placeholder="$0"
            className="input-field text-right"
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="input-label">Marginal Federal Tax Rate</label>
          <select
            value={tl.marginalRate}
            onChange={(e) => handleChange('marginalRate', Number(e.target.value))}
            className="input-field"
          >
            <option value="">Select rate...</option>
            {MARGINAL_RATES.map((r) => (
              <option key={r} value={r}>
                {r}%
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="input-label">Effective / Average Tax Rate (%)</label>
          <input
            type="text"
            inputMode="decimal"
            value={tl.effectiveRate || ''}
            onChange={(e) =>
              handleChange(
                'effectiveRate',
                Number(String(e.target.value).replace(/[^0-9.]/g, '')) || 0
              )
            }
            placeholder="e.g. 22"
            className="input-field"
          />
        </div>
      </div>

      <NavButtons onBack={onBack} onNext={onNext} />
    </div>
  );
}
