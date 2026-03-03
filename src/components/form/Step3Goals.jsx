import NavButtons from './NavButtons';

const STATUS_OPTIONS = ['On Track', 'Behind', 'Started', 'Not Started', 'Completed'];
const STATUS_COLORS = {
  'On Track': 'bg-green-100 text-green-800',
  Behind: 'bg-red-100 text-red-800',
  Started: 'bg-amber-100 text-amber-800',
  'Not Started': 'bg-gray-100 text-gray-500',
  Completed: 'bg-blue-100 text-blue-800',
};
const MAX_GOALS = 6;

export default function Step3Goals({ data, update, onBack, onNext }) {
  const goals = data.goals;

  function updateGoal(index, field, value) {
    const updated = goals.map((g, i) =>
      i === index ? { ...g, [field]: value } : g
    );
    update('goals', updated);
  }

  function addGoal() {
    if (goals.length >= MAX_GOALS) return;
    update('goals', [...goals, { description: '', status: 'On Track' }]);
  }

  function removeGoal(index) {
    if (goals.length <= 1) return;
    update('goals', goals.filter((_, i) => i !== index));
  }

  return (
    <div>
      <h2 className="mb-2 font-display text-xl font-bold text-navy">
        Financial Goals
      </h2>
      <p className="mb-5 text-xs text-gray-400">
        Add up to {MAX_GOALS} goals and select the current status for each.
      </p>

      <div className="space-y-3">
        {goals.map((goal, i) => (
          <div
            key={i}
            className="flex flex-col gap-3 rounded-lg border border-gray-200 bg-mw-bg p-4 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label className="input-label">Goal {i + 1}</label>
              <input
                type="text"
                value={goal.description}
                onChange={(e) => updateGoal(i, 'description', e.target.value)}
                placeholder="e.g. Retire at 62 with $3M portfolio"
                className="input-field"
              />
            </div>
            <div className="w-full sm:w-40">
              <label className="input-label">Status</label>
              <select
                value={goal.status}
                onChange={(e) => updateGoal(i, 'status', e.target.value)}
                className="input-field"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <span
                className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  STATUS_COLORS[goal.status] || ''
                }`}
              >
                {goal.status}
              </span>
            </div>
            {goals.length > 1 && (
              <button
                type="button"
                onClick={() => removeGoal(i)}
                className="self-end text-xs font-semibold text-red-500 hover:text-red-700"
              >
                Remove
              </button>
            )}
          </div>
        ))}
      </div>

      {goals.length < MAX_GOALS && (
        <button
          type="button"
          onClick={addGoal}
          className="mt-3 text-sm font-semibold text-mw-blue hover:underline"
        >
          + Add Goal
        </button>
      )}

      <NavButtons onBack={onBack} onNext={onNext} />
    </div>
  );
}
