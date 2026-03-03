import { useRef, useEffect } from 'react';
import html2canvas from 'html2canvas';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from 'recharts';

const CF_COLORS = ['#1F4F82', '#2E7D32', '#C62828', '#D97706'];
const ALLOC_COLORS = [
  '#0F2742', '#1F4F82', '#2563EB', '#3B82F6', '#60A5FA',
  '#93C5FD', '#6B7280', '#D97706', '#A78BFA', '#34D399',
];

export default function OffscreenCharts({ planData, onChartsReady }) {
  const donutRef = useRef(null);
  const barsRef = useRef(null);
  const lineRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const [donut, bars, line] = await Promise.all([
          capture(donutRef.current),
          capture(barsRef.current),
          capture(lineRef.current),
        ]);
        onChartsReady({
          cashFlowChart: donut,
          allocationChart: bars,
          netWorthChart: line,
        });
      } catch (err) {
        console.error('Chart capture failed:', err);
        onChartsReady({
          cashFlowChart: null,
          allocationChart: null,
          netWorthChart: null,
        });
      }
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  async function capture(el) {
    if (!el) return null;
    const canvas = await html2canvas(el, {
      backgroundColor: '#FFFFFF',
      scale: 2,
      logging: false,
      useCORS: true,
    });
    return canvas.toDataURL('image/png');
  }

  // --- Cash Flow donut: use last year with income > 0 ---
  const cf = planData.cashFlow;
  let pyIdx = 3;
  for (let i = 3; i >= 0; i--) {
    if (cf.income[i] > 0) {
      pyIdx = i;
      break;
    }
  }
  const income = cf.income[pyIdx] || 1;
  const donutData = [
    { name: 'Live', value: cf.live[pyIdx] || 0 },
    { name: 'Give', value: cf.give[pyIdx] || 0 },
    { name: 'Owe', value: cf.owe[pyIdx] || 0 },
    { name: 'Grow', value: cf.grow[pyIdx] || 0 },
  ].filter((d) => d.value > 0);

  if (donutData.length === 0) {
    donutData.push({ name: 'No Data', value: 1 });
  }

  // --- Asset Allocation bars ---
  const aaEntries = Object.entries(planData.assetAllocation)
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({ name: key, value }));

  // --- Net Worth line ---
  const nwData = planData.netWorth
    .filter((p) => p.date || p.value)
    .map((p) => ({ name: p.date || '', value: p.value || 0 }));

  return (
    <div
      style={{
        position: 'fixed',
        left: '-9999px',
        top: 0,
        opacity: 0,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      {/* Cash Flow Donut */}
      <div ref={donutRef} style={{ width: 280, height: 280, background: '#fff' }}>
        <PieChart width={280} height={280}>
          <Pie
            data={donutData}
            cx={140}
            cy={140}
            innerRadius={55}
            outerRadius={110}
            dataKey="value"
            startAngle={90}
            endAngle={-270}
            label={({ name, percent }) =>
              `${name} ${(percent * 100).toFixed(0)}%`
            }
            labelLine={false}
            fontSize={11}
          >
            {donutData.map((_, i) => (
              <Cell key={i} fill={CF_COLORS[i % CF_COLORS.length]} />
            ))}
          </Pie>
        </PieChart>
      </div>

      {/* Asset Allocation Horizontal Bars */}
      <div ref={barsRef} style={{ width: 400, height: 260, background: '#fff' }}>
        <BarChart
          width={400}
          height={260}
          data={aaEntries}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            type="number"
            domain={[0, 100]}
            tickFormatter={(v) => `${v}%`}
            fontSize={10}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={95}
            tick={{ fontSize: 10 }}
          />
          <Bar dataKey="value">
            {aaEntries.map((_, i) => (
              <Cell key={i} fill={ALLOC_COLORS[i % ALLOC_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </div>

      {/* Net Worth Line Chart */}
      <div ref={lineRef} style={{ width: 400, height: 200, background: '#fff' }}>
        <LineChart
          width={400}
          height={200}
          data={nwData}
          margin={{ top: 10, right: 20, left: 30, bottom: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={{ fontSize: 9 }} />
          <YAxis
            tickFormatter={(v) =>
              v >= 1000000
                ? `$${(v / 1000000).toFixed(1)}M`
                : `$${(v / 1000).toFixed(0)}k`
            }
            tick={{ fontSize: 9 }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#0F2742"
            strokeWidth={2}
            dot={{ fill: '#1F4F82', r: 3 }}
          />
        </LineChart>
      </div>
    </div>
  );
}
