import NavButtons from './NavButtons';

const MAX_ROWS = 20;

function parseVal(raw) {
  return Number(String(raw).replace(/[^0-9.-]/g, '')) || 0;
}

export default function Step5NetWorth({ data, update, onBack, onNext }) {
  const netWorth = data.netWorth;

  function updateRow(index, field, value) {
    const updated = netWorth.map((row, i) =>
      i === index
        ? { ...row, [field]: field === 'value' ? parseVal(value) : value }
        : row
    );
    update('netWorth', updated);
  }

  function addRow() {
    if (netWorth.length >= MAX_ROWS) return;
    update('netWorth', [...netWorth, { date: '', value: 0 }]);
  }

  function removeRow(index) {
    if (netWorth.length <= 1) return;
    update('netWorth', netWorth.filter((_, i) => i !== index));
  }

  return (
    <div>
      <h2 className="mb-2 font-display text-xl font-bold text-navy">
        Net Worth History
      </h2>
      <p className="mb-1 text-xs text-gray-400">
        Enter historical net worth data points. These generate a line chart on
        your plan.
      </p>
      <p className="mb-5 text-[10px] italic text-gray-400">
        Source: your financial planning software (e.g., eMoney, RightCapital)
      </p>

      <div className="space-y-2">
        {netWorth.map((row, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="w-6 text-xs text-gray-400">{i + 1}.</span>
            <input
              type="text"
              value={row.date}
              onChange={(e) => updateRow(i, 'date', e.target.value)}
              placeholder="e.g. Dec 2022"
              className="input-field w-36"
            />
            <input
              type="text"
              inputMode="decimal"
              value={row.value || ''}
              onChange={(e) => updateRow(i, 'value', e.target.value)}
              placeholder="$0"
              className="input-field flex-1 text-right"
            />
            {netWorth.length > 1 && (
              <button
                type="button"
                onClick={() => removeRow(i)}
                className="text-xs font-semibold text-red-500 hover:text-red-700"
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>

      {netWorth.length < MAX_ROWS && (
        <button
          type="button"
          onClick={addRow}
          className="mt-3 text-sm font-semibold text-mw-blue hover:underline"
        >
          + Add Data Point
        </button>
      )}

      <NavButtons onBack={onBack} onNext={onNext} />
    </div>
  );
}
