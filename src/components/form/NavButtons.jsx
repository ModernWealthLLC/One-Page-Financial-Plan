export default function NavButtons({ onBack, onNext, onGenerate, nextDisabled }) {
  return (
    <div className="mt-8 flex items-center gap-4">
      {onBack && (
        <button type="button" onClick={onBack} className="btn-nav border border-silver text-navy hover:bg-gray-50">
          &larr; Back
        </button>
      )}
      <div className="flex-1" />
      {onNext && (
        <button
          type="button"
          onClick={onNext}
          disabled={nextDisabled}
          className="btn-nav bg-navy text-white hover:bg-mw-blue disabled:cursor-not-allowed disabled:opacity-50"
        >
          Next &rarr;
        </button>
      )}
      {onGenerate && (
        <button
          type="button"
          onClick={onGenerate}
          className="btn-primary"
        >
          Generate My One Page Financial Plan &rarr;
        </button>
      )}
    </div>
  );
}
