import NavButtons from './NavButtons';

const ASSET_CLASSES = [
  { key: 'Large Cap', label: 'Large Cap' },
  { key: 'Mid Cap', label: 'Mid Cap' },
  { key: 'Small Cap', label: 'Small Cap' },
  { key: 'International', label: 'International' },
  { key: 'Emerging Markets', label: 'Emerging Markets' },
  { key: 'Bonds', label: 'Bonds / Fixed Income' },
  { key: 'Real Estate', label: 'Real Estate' },
  { key: 'Alternatives', label: 'Alternatives' },
  { key: 'Cash', label: 'Cash' },
  { key: 'Business / Illiquid', label: 'Business / Illiquid' },
];

function parseNum(raw) {
  return Number(String(raw).replace(/[^0-9.]/g, '')) || 0;
}

export default function Step4AssetAllocation({ data, update, onBack, onNext }) {
  const aa = data.assetAllocation;
  const total = Object.values(aa).reduce((sum, v) => sum + (Number(v) || 0), 0);
  const isValid = Math.round(total * 10) / 10 === 100;

  function handleChange(key, rawValue) {
    update('assetAllocation', { ...aa, [key]: parseNum(rawValue) });
  }

  return (
    <div>
      <h2 className="mb-2 font-display text-xl font-bold text-navy">
        Asset Allocation
      </h2>
      <p className="mb-5 text-xs text-gray-400">
        Enter the target percentage for each asset class. Must total 100%.
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ASSET_CLASSES.map(({ key, label }) => (
          <div key={key} className="flex items-center gap-3">
            <label className="w-40 text-sm font-medium text-gray-700">
              {label}
            </label>
            <div className="relative flex-1">
              <input
                type="text"
                inputMode="decimal"
                value={aa[key] || ''}
                onChange={(e) => handleChange(key, e.target.value)}
                placeholder="0"
                className="input-field pr-8 text-right"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">
                %
              </span>
            </div>
          </div>
        ))}
      </div>

      <div
        className={`mt-5 text-right text-sm font-bold ${
          isValid ? 'text-green-600' : 'text-red-600'
        }`}
      >
        Total: {Math.round(total * 10) / 10}%
        {!isValid && (
          <span className="ml-2 text-xs font-normal">
            {total < 100
              ? `(${Math.round((100 - total) * 10) / 10}% remaining)`
              : `(${Math.round((total - 100) * 10) / 10}% over)`}
          </span>
        )}
      </div>

      <NavButtons onBack={onBack} onNext={onNext} />
    </div>
  );
}
