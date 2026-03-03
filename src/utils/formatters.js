export function formatCurrency(num) {
  const n = Number(num);
  if (isNaN(n)) return '$0';
  return '$' + n.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

export function formatPct(ratio) {
  if (!isFinite(ratio) || isNaN(ratio)) return '0.0%';
  return (ratio * 100).toFixed(1) + '%';
}

export function safeNum(val) {
  const n = Number(val);
  return isNaN(n) ? 0 : n;
}
