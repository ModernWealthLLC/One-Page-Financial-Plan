const MAX_ITEMS = 8;

function ItemList({ title, items, listKey, onUpdate }) {
  function updateItem(index, value) {
    const updated = [...items];
    updated[index] = value;
    onUpdate(listKey, updated);
  }

  function addItem() {
    if (items.length >= MAX_ITEMS) return;
    onUpdate(listKey, [...items, '']);
  }

  function removeItem(index) {
    if (items.length <= 1) return;
    onUpdate(listKey, items.filter((_, i) => i !== index));
  }

  return (
    <div>
      <h3 className="mb-3 text-sm font-bold text-navy">{title}</h3>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-5 text-xs text-gray-400">{i + 1}.</span>
            <input
              type="text"
              value={item}
              onChange={(e) => updateItem(i, e.target.value)}
              placeholder={`Action item ${i + 1}`}
              className="input-field flex-1"
            />
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => removeItem(i)}
                className="text-xs text-red-500 hover:text-red-700"
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>
      {items.length < MAX_ITEMS && (
        <button
          type="button"
          onClick={addItem}
          className="mt-2 text-sm font-semibold text-mw-blue hover:underline"
        >
          + Add Item
        </button>
      )}
    </div>
  );
}

export default function Step7ActionItems({ data, update, onBack, onGenerate }) {
  return (
    <div>
      <h2 className="mb-5 font-display text-xl font-bold text-navy">
        Action Items
      </h2>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <ItemList
          title="Action Items — Now"
          items={data.actionItemsNow}
          listKey="actionItemsNow"
          onUpdate={update}
        />
        <ItemList
          title="Action Items — Future"
          items={data.actionItemsFuture}
          listKey="actionItemsFuture"
          onUpdate={update}
        />
      </div>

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
        <button type="button" onClick={onGenerate} className="btn-primary">
          Generate My One Page Financial Plan &rarr;
        </button>
      </div>
    </div>
  );
}
