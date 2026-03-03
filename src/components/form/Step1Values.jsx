const VALUE_PLACEHOLDERS = [
  'e.g. Responsible stewardship',
  'e.g. Debt freedom',
  'e.g. Quality time as a family',
  'e.g. Financial independence',
  'e.g. Legacy',
];

export default function Step1Values({ data, update, hasSavedData, onNext }) {
  function handleValueChange(index, val) {
    const updated = [...data.values];
    updated[index] = val;
    update('values', updated);
  }

  return (
    <div>
      {hasSavedData && (
        <div className="mb-4 rounded-md border border-mw-blue/30 bg-mw-blue/5 px-4 py-3 text-sm text-mw-blue">
          Saved progress found — continuing where you left off.
        </div>
      )}

      <h2 className="mb-6 font-display text-xl font-bold text-navy">
        Family Values
      </h2>

      <div className="space-y-5">
        <div>
          <label className="input-label">Client Name(s) *</label>
          <input
            type="text"
            value={data.clientName}
            onChange={(e) => update('clientName', e.target.value)}
            placeholder="e.g. The Smith Family or Jack and Jill Smith"
            className="input-field"
          />
        </div>

        <div>
          <label className="input-label">Date</label>
          <input
            type="text"
            value={data.date}
            onChange={(e) => update('date', e.target.value)}
            className="input-field"
          />
        </div>

        <div>
          <label className="input-label">Your Core Values</label>
          <p className="mb-3 text-xs text-gray-400">
            Enter up to 5 values that guide your financial decisions.
          </p>
          <div className="space-y-3">
            {data.values.map((val, i) => (
              <input
                key={i}
                type="text"
                value={val}
                onChange={(e) => handleValueChange(i, e.target.value)}
                placeholder={VALUE_PLACEHOLDERS[i]}
                className="input-field"
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          type="button"
          onClick={onNext}
          disabled={!data.clientName.trim()}
          className="btn-nav bg-navy text-white hover:bg-mw-blue disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next &rarr;
        </button>
      </div>
    </div>
  );
}
