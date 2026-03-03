import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
} from '@react-pdf/renderer';
import { formatCurrency } from '../../utils/formatters';

const NAVY = '#0F2742';
const BLUE = '#1F4F82';
const SILVER = '#C9CCD1';
const BG = '#F7F9FC';

const s = StyleSheet.create({
  page: {
    padding: '18 24 16 24',
    fontFamily: 'Helvetica',
    fontSize: 7,
    color: NAVY,
    backgroundColor: '#FFFFFF',
  },
  // Header
  header: {
    textAlign: 'center',
    borderBottomWidth: 2,
    borderBottomColor: NAVY,
    paddingBottom: 4,
    marginBottom: 5,
  },
  headerTitle: { fontSize: 14, fontFamily: 'Helvetica-Bold', color: NAVY },
  headerSub: { fontSize: 7, color: SILVER, marginTop: 1 },
  // Section
  secTitle: {
    fontSize: 7,
    fontFamily: 'Helvetica-Bold',
    color: NAVY,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    borderBottomWidth: 1,
    borderBottomColor: NAVY,
    paddingBottom: 2,
    marginBottom: 3,
    marginTop: 5,
  },
  // Layout
  row: { flexDirection: 'row', gap: 8 },
  col: { flex: 1 },
  // Values
  valBox: {
    backgroundColor: BG,
    borderWidth: 0.5,
    borderColor: SILVER,
    borderRadius: 3,
    padding: '3 5',
    textAlign: 'center',
    flex: 1,
  },
  valLabel: { fontSize: 5, color: SILVER, textTransform: 'uppercase' },
  valText: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: NAVY, marginTop: 1 },
  // Table
  tHead: { flexDirection: 'row', backgroundColor: NAVY, padding: '2 4' },
  tHeadText: { color: '#FFF', fontSize: 5.5, fontFamily: 'Helvetica-Bold', textTransform: 'uppercase' },
  tRow: { flexDirection: 'row', borderBottomWidth: 0.3, borderBottomColor: '#E0E0E0', padding: '1.5 4' },
  tCell: { fontSize: 6 },
  tCellBold: { fontSize: 6, fontFamily: 'Helvetica-Bold' },
  // Status
  statusOn: { color: '#2E7D32', fontFamily: 'Helvetica-Bold', fontSize: 6 },
  statusBehind: { color: '#C62828', fontFamily: 'Helvetica-Bold', fontSize: 6 },
  statusStarted: { color: '#B8860B', fontFamily: 'Helvetica-Bold', fontSize: 6 },
  statusNot: { color: SILVER, fontFamily: 'Helvetica-Bold', fontSize: 6 },
  statusDone: { color: BLUE, fontFamily: 'Helvetica-Bold', fontSize: 6 },
  // Tax boxes
  taxBox: {
    backgroundColor: BG,
    borderWidth: 0.5,
    borderColor: SILVER,
    borderRadius: 3,
    padding: 5,
    textAlign: 'center',
    width: 65,
  },
  taxRate: { fontSize: 12, fontFamily: 'Helvetica-Bold', color: NAVY },
  taxLabel: { fontSize: 5, color: SILVER, textTransform: 'uppercase' },
  // Footer
  footer: {
    position: 'absolute',
    bottom: 10,
    left: 24,
    right: 24,
    textAlign: 'center',
    fontSize: 6,
    color: SILVER,
    borderTopWidth: 0.5,
    borderTopColor: SILVER,
    paddingTop: 3,
  },
  bullet: { fontSize: 6, marginBottom: 1 },
  bulletBold: { fontSize: 6, fontFamily: 'Helvetica-Bold', marginBottom: 2 },
});

function statusStyle(status) {
  const map = {
    'On Track': s.statusOn,
    Behind: s.statusBehind,
    Started: s.statusStarted,
    'Not Started': s.statusNot,
    Completed: s.statusDone,
  };
  return map[status] || s.statusNot;
}

export default function PlanDocument({ planData, chartImages }) {
  const cf = planData.cashFlow;
  const tl = planData.taxLocation;
  const tlTotal = (tl.taxable || 0) + (tl.taxDeferred || 0) + (tl.taxFree || 0);
  const tlPct = (v) => (tlTotal > 0 ? Math.round((v / tlTotal) * 100) : 0);

  return (
    <Document>
      <Page size={[792, 612]} style={s.page}>
        {/* HEADER */}
        <View style={s.header}>
          <Text style={s.headerTitle}>
            {planData.clientName || 'Family'} One Page Plan
          </Text>
          <Text style={s.headerSub}>
            {planData.date} {'  |  '} EVOKE&reg; Vision by Modern Wealth
          </Text>
        </View>

        {/* VALUES */}
        <Text style={s.secTitle}>Our Values</Text>
        <View style={[s.row, { gap: 4, marginBottom: 3 }]}>
          {planData.values.map((v, i) =>
            v ? (
              <View key={i} style={s.valBox}>
                <Text style={s.valText}>{v}</Text>
              </View>
            ) : null
          )}
        </View>

        {/* 2-COLUMN BODY */}
        <View style={[s.row, { gap: 12, flex: 1 }]}>
          {/* LEFT */}
          <View style={s.col}>
            {/* Cash Flow */}
            <Text style={s.secTitle}>Cash Flow Summary</Text>
            <View style={[s.row, { gap: 6 }]}>
              <View style={{ width: 100, height: 100 }}>
                {chartImages.cashFlowChart && (
                  <Image
                    src={chartImages.cashFlowChart}
                    style={{ width: 100, height: 100 }}
                  />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <View style={s.tHead}>
                  <Text style={[s.tHeadText, { width: 38 }]}> </Text>
                  {cf.years.map((yr, i) => (
                    <Text
                      key={i}
                      style={[s.tHeadText, { flex: 1, textAlign: 'right' }]}
                    >
                      {yr || `Yr${i + 1}`}
                    </Text>
                  ))}
                </View>
                {['income', 'live', 'give', 'owe', 'grow'].map((key) => (
                  <View key={key} style={s.tRow}>
                    <Text style={[s.tCellBold, { width: 38 }]}>
                      {key.charAt(0).toUpperCase() + key.slice(1)}
                    </Text>
                    {cf[key].map((val, i) => (
                      <Text
                        key={i}
                        style={[s.tCell, { flex: 1, textAlign: 'right' }]}
                      >
                        {formatCurrency(val)}
                      </Text>
                    ))}
                  </View>
                ))}
              </View>
            </View>

            {/* Goals */}
            <Text style={s.secTitle}>Goals</Text>
            {planData.goals
              .filter((g) => g.description)
              .map((goal, i) => (
                <View
                  key={i}
                  style={[
                    s.tRow,
                    { justifyContent: 'space-between', paddingVertical: 2 },
                  ]}
                >
                  <Text style={[s.tCell, { flex: 1 }]}>{goal.description}</Text>
                  <Text style={statusStyle(goal.status)}>{goal.status}</Text>
                </View>
              ))}

            {/* Action Items */}
            <Text style={s.secTitle}>Action Items</Text>
            <View style={s.row}>
              <View style={s.col}>
                <Text style={s.bulletBold}>Now</Text>
                {planData.actionItemsNow.filter(Boolean).map((item, i) => (
                  <Text key={i} style={s.bullet}>
                    {'\u2022'} {item}
                  </Text>
                ))}
              </View>
              <View style={s.col}>
                <Text style={s.bulletBold}>Future</Text>
                {planData.actionItemsFuture.filter(Boolean).map((item, i) => (
                  <Text key={i} style={s.bullet}>
                    {'\u2022'} {item}
                  </Text>
                ))}
              </View>
            </View>
          </View>

          {/* RIGHT */}
          <View style={s.col}>
            {/* Asset Allocation */}
            <Text style={s.secTitle}>Asset Allocation</Text>
            {chartImages.allocationChart && (
              <Image
                src={chartImages.allocationChart}
                style={{ width: '100%', height: 110 }}
              />
            )}

            {/* Net Worth */}
            <Text style={s.secTitle}>Net Worth History</Text>
            {chartImages.netWorthChart && (
              <Image
                src={chartImages.netWorthChart}
                style={{ width: '100%', height: 80 }}
              />
            )}

            {/* Tax / Asset Location */}
            <Text style={s.secTitle}>Asset Location</Text>
            <View style={s.row}>
              <View style={s.col}>
                <View style={s.tHead}>
                  <Text style={[s.tHeadText, { flex: 1 }]}>Type</Text>
                  <Text style={[s.tHeadText, { width: 55, textAlign: 'right' }]}>
                    Amount
                  </Text>
                  <Text style={[s.tHeadText, { width: 28, textAlign: 'right' }]}>
                    %
                  </Text>
                </View>
                {[
                  { label: 'Taxable', val: tl.taxable },
                  { label: 'Tax-Deferred', val: tl.taxDeferred },
                  { label: 'Tax-Free', val: tl.taxFree },
                ].map((row, i) => (
                  <View key={i} style={s.tRow}>
                    <Text style={[s.tCell, { flex: 1 }]}>{row.label}</Text>
                    <Text style={[s.tCell, { width: 55, textAlign: 'right' }]}>
                      {formatCurrency(row.val)}
                    </Text>
                    <Text style={[s.tCell, { width: 28, textAlign: 'right' }]}>
                      {tlPct(row.val)}%
                    </Text>
                  </View>
                ))}
                <View style={[s.tRow, { borderTopWidth: 1, borderTopColor: NAVY }]}>
                  <Text style={[s.tCellBold, { flex: 1 }]}>Total</Text>
                  <Text style={[s.tCellBold, { width: 55, textAlign: 'right' }]}>
                    {formatCurrency(tlTotal)}
                  </Text>
                  <Text style={[s.tCellBold, { width: 28, textAlign: 'right' }]}>
                    100%
                  </Text>
                </View>
              </View>

              <View style={{ width: 75, gap: 4, alignItems: 'center' }}>
                <View style={s.taxBox}>
                  <Text style={s.taxRate}>
                    {tl.marginalRate ? `${tl.marginalRate}%` : '\u2014'}
                  </Text>
                  <Text style={s.taxLabel}>Marginal</Text>
                </View>
                <View style={s.taxBox}>
                  <Text style={s.taxRate}>
                    {tl.effectiveRate ? `${tl.effectiveRate}%` : '\u2014'}
                  </Text>
                  <Text style={s.taxLabel}>Effective</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* FOOTER */}
        <View style={s.footer}>
          <Text>
            www.modernwealthllc.com {'  |  '} 888-692-3897
          </Text>
          <Text>
            Modern Wealth is a Registered Investment Advisor in Pennsylvania
          </Text>
        </View>
      </Page>
    </Document>
  );
}
