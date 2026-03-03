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
} from 'recharts';

const CF_COLORS = ['#1F4F82', '#2E7D32', '#C62828', '#D97706'];
const ALLOC_COLORS = [
  '#0F2742', '#1F4F82', '#2563EB', '#3B82F6', '#60A5FA',
  '#93C5FD', '#6B7280', '#D97706', '#A78BFA', '#34D399',
];

export default function OffscreenCharts({ planData, onChartsReady }) {
  const donutRef = useRef(null);
  const barsRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      try {
        const [donut, bars] = await Promise.all([
          capture(donutRef.current),
          capture(barsRef.current),
        ]);
        onChartsReady({
          cashFlowChart: donut,
          allocationChart: bars,
        });
      } catch (err) {
        console.error('Chart capture failed:', err);
        onChartsReady({
          cashFlowChart: null,
          allocationChart: null,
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

  // --- Cash Flow donut: compute from monthly sub-categories ---
  const cf = planData.cashFlow;
  const sumObj = (obj) =>
    Object.values(obj).reduce((s, v) => s + (Number(v) || 0), 0);

  const monthlyIncome = sumObj(cf.incomeBreakdown);
  const monthlyGive = sumObj(cf.giveBreakdown);
  const monthlyOwe = sumObj(cf.oweBreakdown);
  const monthlyGrow = sumObj(cf.growBreakdown);
  const monthlyLive = monthlyIncome - monthlyGive - monthlyOwe - monthlyGrow;

  let donutData = [
    { name: 'Live', value: Math.max(0, monthlyLive * 12) },
    { name: 'Give', value: monthlyGive * 12 },
    { name: 'Owe', value: monthlyOwe * 12 },
    { name: 'Grow', value: monthlyGrow * 12 },
  ].filter((d) => d.value > 0);

  if (donutData.length === 0) {
    donutData = [{ name: 'No Data', value: 1 }];
  }

  // --- Asset Allocation bars ---
  const aaEntries = Object.entries(planData.assetAllocation)
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({ name: key, value }));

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
    </div>
  );
}
