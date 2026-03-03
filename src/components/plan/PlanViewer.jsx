import { useState } from 'react';
import { PDFViewer } from '@react-pdf/renderer';
import PlanDocument from './PlanDocument';
import OffscreenCharts from './OffscreenCharts';

export default function PlanViewer({ planData, onStartOver }) {
  const [chartImages, setChartImages] = useState(null);

  function handleChartsReady(images) {
    setChartImages(images);
  }

  return (
    <div className="flex min-h-screen flex-col bg-mw-bg">
      {/* Off-screen chart rendering */}
      <OffscreenCharts planData={planData} onChartsReady={handleChartsReady} />

      {/* Top bar */}
      <div className="flex items-center justify-between bg-navy px-5 py-3">
        <span className="font-display text-base font-semibold text-white">
          Modern Wealth &mdash; One Page Financial Plan
        </span>
        <button
          onClick={onStartOver}
          className="rounded border border-silver/50 px-4 py-1.5 text-sm text-silver
                     transition-colors hover:bg-white/10"
        >
          &larr; Start Over
        </button>
      </div>

      {/* PDF viewer or loading */}
      {chartImages ? (
        <div
          className="flex-1"
          style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
        >
          <PDFViewer
            width="100%"
            height="100%"
            showToolbar={false}
            style={{ border: 'none', height: 'calc(100vh - 52px)' }}
          >
            <PlanDocument planData={planData} chartImages={chartImages} />
          </PDFViewer>
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-silver/30 border-t-navy" />
            <p className="text-sm text-gray-500">
              Generating your financial plan...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
