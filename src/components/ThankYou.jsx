export default function ThankYou({ onStartOver }) {
  return (
    <div className="min-h-screen bg-mw-bg font-body">
      <div className="mx-auto max-w-xl px-4 pt-24 text-center">
        <div className="rounded-lg border border-gray-200 bg-white p-10 shadow-sm">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
            &#10003;
          </div>
          <h1 className="font-display text-2xl font-bold text-navy">
            Thank You!
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            Your financial information has been submitted successfully. Your
            advisor has been notified and will be in touch soon.
          </p>
          <button
            type="button"
            onClick={onStartOver}
            className="mt-8 rounded-lg border border-silver bg-white px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-gray-50"
          >
            Start Over
          </button>
        </div>
        <footer className="mt-12 text-center text-xs text-gray-400">
          www.modernwealthllc.com | 888-692-3897
          <br />
          Modern Wealth is a Registered Investment Advisor in Pennsylvania
        </footer>
      </div>
    </div>
  );
}
