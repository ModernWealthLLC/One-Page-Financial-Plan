const STEP_LABELS = [
  'Values',
  'Cash Flow',
  'Goals',
  'Allocation',
  'Net Worth',
  'Tax',
  'Actions',
];

export default function ProgressBar({ current, total }) {
  const pct = ((current - 1) / (total - 1)) * 100;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wider text-gray-400">
        {STEP_LABELS.map((label, i) => (
          <span
            key={label}
            className={i + 1 <= current ? 'text-navy' : ''}
          >
            {label}
          </span>
        ))}
      </div>
      <div className="mt-2 h-1.5 w-full rounded-full bg-gray-200">
        <div
          className="h-1.5 rounded-full bg-navy transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-1 text-center text-xs text-gray-400">
        Step {current} of {total}
      </p>
    </div>
  );
}
