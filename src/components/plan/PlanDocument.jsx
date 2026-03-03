import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
} from '@react-pdf/renderer';
import { formatCurrency } from '../../utils/formatters';
import { calculateTaxRates } from '../../utils/taxCalculator';

const NAVY = '#0F2742';
const BLUE = '#1F4F82';
const SILVER = '#C9CCD1';
const BG = '#F7F9FC';

const s = StyleSheet.create({
  page: {
    padding: '24 28 20 28',
    fontFamily: 'Helvetica',
    fontSize: 7,
    color: NAVY,
    backgroundColor: '#FFFFFF',
  },
  header: {
    textAlign: 'center',
    borderBottomWidth: 2,
    borderBottomColor: NAVY,
    paddingBottom: 5,
    marginBottom: 6,
  },
  headerTitle: { fontSize: 14, fontFamily: 'Helvetica-Bold', color: NAVY },
  headerSub: { fontSize: 7, color: SILVER, marginTop: 1 },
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
    marginTop: 7,
  },
  row: { flexDirection: 'row', gap: 8 },
  col: { flex: 1 },
  valBox: {
    backgroundColor: BG,
    borderWidth: 0.5,
    borderColor: SILVER,
    borderRadius: 3,
    padding: '3 5',
    textAlign: 'center',
    flex: 1,
  },
  valText: { fontSize: 7, fontFamily: 'Helvetica-Bold', color: NAVY, marginTop: 1 },
  tHead: { flexDirection: 'row', backgroundColor: NAVY, padding: '2 4' },
  tHeadText: { color: '#FFF', fontSize: 5.5, fontFamily: 'Helvetica-Bold', textTransform: 'uppercase' },
  tRow: { flexDirection: 'row', borderBottomWidth: 0.3, borderBottomColor: '#E0E0E0', padding: '1.5 4' },
  tCell: { fontSize: 6 },
  tCellBold: { fontSize: 6, fontFamily: 'Helvetica-Bold' },
  statusOn: { color: '#2E7D32', fontFamily: 'Helvetica-Bold', fontSize: 6 },
  statusBehind: { color: '#C62828', fontFamily: 'Helvetica-Bold', fontSize: 6 },
  statusStarted: { color: '#B8860B', fontFamily: 'Helvetica-Bold', fontSize: 6 },
  statusNot: { color: SILVER, fontFamily: 'Helvetica-Bold', fontSize: 6 },
  statusDone: { color: BLUE, fontFamily: 'Helvetica-Bold', fontSize: 6 },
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
  footer: {
    position: 'absolute',
    bottom: 12,
    left: 28,
    right: 28,
    textAlign: 'center',
    fontSize: 6,
    color: SILVER,
    borderTopWidth: 0.5,
    borderTopColor: SILVER,
    paddingTop: 3,
  },
  bullet: { fontSize: 6, marginBottom: 1 },
  bulletBold: { fontSize: 6, fontFamily: 'Helvetica-Bold', marginBottom: 2 },
  nwBox: {
    backgroundColor: BG,
    borderWidth: 0.5,
    borderColor: SILVER,
    borderRadius: 3,
    padding: '4 8',
    textAlign: 'center',
    flex: 1,
  },
  nwLabel: { fontSize: 5, color: SILVER, textTransform: 'uppercase' },
  nwValue: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: NAVY, marginTop: 1 },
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

  const sumObj = (obj) =>
    Object.values(obj).reduce((s, v) => s + (Number(v) || 0), 0);
  const sumKeys = (obj, keys) =>
    keys.reduce((s, k) => s + (Number(obj[k]) || 0), 0);

  const DEBT_KEYS = ['mortgage', 'studentLoans', 'autoLoans', 'creditCards', 'otherDebt'];
  const TAX_KEYS = ['federalIncomeTax', 'stateIncomeTax', 'localIncomeTax', 'realEstateTaxes', 'otherTaxes'];

  const monthlyIncome = sumObj(cf.incomeBreakdown);
  const monthlyGive = sumObj(cf.giveBreakdown);
  const monthlyDebt = sumKeys(cf.oweBreakdown, DEBT_KEYS);
  const annualTaxes = sumKeys(cf.oweBreakdown, TAX_KEYS);
  const monthlyOwe = monthlyDebt + annualTaxes / 12;
  const monthlyGrow = sumObj(cf.growBreakdown);
  const monthlyLive = monthlyIncome - monthlyGive - monthlyOwe - monthlyGrow;

  const annualIncome = monthlyIncome * 12;
  const annualLive = monthlyLive * 12;
  const annualGive = monthlyGive * 12;
  const annualOwe = monthlyDebt * 12 + annualTaxes;
  const annualGrow = monthlyGrow * 12;

  const pct = (annual) =>
    annualIncome > 0 ? Math.round((annual / annualIncome) * 100) + '%' : '';

  const entries = planData.netWorthEntries || [];
  const totalAssets = entries
    .filter((e) => e.type === 'asset')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);
  const totalLiabilities = entries
    .filter((e) => e.type === 'liability')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);
  const currentNetWorth = totalAssets - totalLiabilities;

  const taxable = entries
    .filter((e) => e.type === 'asset' && e.accountType === 'Taxable')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);
  const taxDeferred = entries
    .filter((e) => e.type === 'asset' && e.accountType === 'Tax-Deferred')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);
  const taxFree = entries
    .filter((e) => e.type === 'asset' && e.accountType === 'Tax-Free')
    .reduce((s, e) => s + (Number(e.balance) || 0), 0);
  const tlTotal = taxable + taxDeferred + taxFree;
  const tlPct = (v) => (tlTotal > 0 ? Math.round((v / tlTotal) * 100) : 0);

  const { marginalRate, effectiveRate } = calculateTaxRates(
    annualIncome,
    planData.taxLocation.filingStatus
  );

  const cashFlowRows = [
    { label: 'Gross Income', value: annualIncome, pctVal: null, bold: true },
    { label: 'Live', value: annualLive, pctVal: pct(annualLive) },
    { label: 'Give', value: annualGive, pctVal: pct(annualGive) },
    { label: 'Owe', value: annualOwe, pctVal: pct(annualOwe) },
    { label: 'Grow', value: annualGrow, pctVal: pct(annualGrow) },
  ];

  return (
    <Document>
      <Page size={[612, 792]} style={s.page}>
        {/* HEADER */}
        <View style={s.header}>
          <Text style={s.headerTitle}>
            {planData.clientName || 'Family'} One Page Plan
          </Text>
          <Text style={s.headerSub}>
            {planData.date} {'  |  '} Modern Wealth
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
            <Text style={s.secTitle}>Cash Flow Summary — {cf.year}</Text>
            <View style={[s.row, { gap: 6 }]}>
              <View style={{ width: 90, height: 90 }}>
                {chartImages.cashFlowChart && (
                  <Image
                    src={chartImages.cashFlowChart}
                    style={{ width: 90, height: 90 }}
                  />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <View style={s.tHead}>
                  <Text style={[s.tHeadText, { flex: 1 }]}> </Text>
                  <Text style={[s.tHeadText, { width: 55, textAlign: 'right' }]}>
                    Annual
                  </Text>
                  <Text style={[s.tHeadText, { width: 24, textAlign: 'right' }]}>
                    %
                  </Text>
                </View>
                {cashFlowRows.map((row) => (
                  <View key={row.label} style={s.tRow}>
                    <Text
                      style={[row.bold ? s.tCellBold : s.tCell, { flex: 1 }]}
                    >
                      {row.label}
                    </Text>
                    <Text
                      style={[
                        row.bold ? s.tCellBold : s.tCell,
                        { width: 55, textAlign: 'right' },
                      ]}
                    >
                      {formatCurrency(row.value)}
                    </Text>
                    <Text style={[s.tCell, { width: 24, textAlign: 'right' }]}>
                      {row.pctVal || ''}
                    </Text>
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
                {planData.actionItemsNow.filter(Boolean).length > 0 ? (
                  planData.actionItemsNow.filter(Boolean).map((item, i) => (
                    <Text key={i} style={s.bullet}>
                      {'\u2022'} {item}
                    </Text>
                  ))
                ) : (
                  <Text style={[s.bullet, { color: SILVER }]}>
                    To be completed by advisor
                  </Text>
                )}
              </View>
              <View style={s.col}>
                <Text style={s.bulletBold}>Future</Text>
                {planData.actionItemsFuture.filter(Boolean).length > 0 ? (
                  planData.actionItemsFuture.filter(Boolean).map((item, i) => (
                    <Text key={i} style={s.bullet}>
                      {'\u2022'} {item}
                    </Text>
                  ))
                ) : (
                  <Text style={[s.bullet, { color: SILVER }]}>
                    To be completed by advisor
                  </Text>
                )}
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
                style={{ width: '100%', height: 120 }}
              />
            )}

            {/* Current Net Worth */}
            <Text style={s.secTitle}>Current Net Worth</Text>
            <View style={[s.row, { gap: 4 }]}>
              <View style={s.nwBox}>
                <Text style={s.nwLabel}>Total Assets</Text>
                <Text style={s.nwValue}>{formatCurrency(totalAssets)}</Text>
              </View>
              <View style={s.nwBox}>
                <Text style={s.nwLabel}>Liabilities</Text>
                <Text style={[s.nwValue, { color: '#C62828' }]}>
                  {formatCurrency(totalLiabilities)}
                </Text>
              </View>
              <View style={s.nwBox}>
                <Text style={s.nwLabel}>Net Worth</Text>
                <Text style={s.nwValue}>{formatCurrency(currentNetWorth)}</Text>
              </View>
            </View>

            {/* Tax / Asset Location */}
            <Text style={s.secTitle}>Asset Location</Text>
            <View style={s.row}>
              <View style={s.col}>
                <View style={s.tHead}>
                  <Text style={[s.tHeadText, { flex: 1 }]}>Type</Text>
                  <Text style={[s.tHeadText, { width: 50, textAlign: 'right' }]}>
                    Amount
                  </Text>
                  <Text style={[s.tHeadText, { width: 24, textAlign: 'right' }]}>
                    %
                  </Text>
                </View>
                {[
                  { label: 'Taxable', val: taxable },
                  { label: 'Tax-Deferred', val: taxDeferred },
                  { label: 'Tax-Free', val: taxFree },
                ].map((row, i) => (
                  <View key={i} style={s.tRow}>
                    <Text style={[s.tCell, { flex: 1 }]}>{row.label}</Text>
                    <Text style={[s.tCell, { width: 50, textAlign: 'right' }]}>
                      {formatCurrency(row.val)}
                    </Text>
                    <Text style={[s.tCell, { width: 24, textAlign: 'right' }]}>
                      {tlPct(row.val)}%
                    </Text>
                  </View>
                ))}
                <View style={[s.tRow, { borderTopWidth: 1, borderTopColor: NAVY }]}>
                  <Text style={[s.tCellBold, { flex: 1 }]}>Total</Text>
                  <Text style={[s.tCellBold, { width: 50, textAlign: 'right' }]}>
                    {formatCurrency(tlTotal)}
                  </Text>
                  <Text style={[s.tCellBold, { width: 24, textAlign: 'right' }]}>
                    100%
                  </Text>
                </View>
              </View>

              <View style={{ width: 70, gap: 4, alignItems: 'center' }}>
                <View style={s.taxBox}>
                  <Text style={s.taxRate}>
                    {marginalRate ? `${marginalRate}%` : '\u2014'}
                  </Text>
                  <Text style={s.taxLabel}>Marginal</Text>
                </View>
                <View style={s.taxBox}>
                  <Text style={s.taxRate}>
                    {effectiveRate ? `${effectiveRate}%` : '\u2014'}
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
