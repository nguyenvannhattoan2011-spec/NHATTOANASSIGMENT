const vndFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 0,
});

export function formatVND(amount: number): string {
  if (!Number.isFinite(amount)) return '0 ₫';
  return vndFormatter.format(Math.round(amount));
}

export function formatCompactVND(amount: number): string {
  if (!Number.isFinite(amount)) return '0 ₫';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}${(abs / 1_000_000_000).toFixed(1).replace('.', ',')} tỷ`;
  }
  if (abs >= 1_000_000) {
    const val = abs / 1_000_000;
    const formatted = Number.isInteger(val) ? val.toString() : val.toFixed(1).replace('.', ',');
    return `${sign}${formatted} tr`;
  }
  if (abs >= 1_000) {
    return `${sign}${numberFormatter.format(Math.round(abs / 1_000))}k`;
  }
  return `${sign}${numberFormatter.format(Math.round(abs))} ₫`;
}

export function parseVNDInput(raw: string): number {
  const cleaned = raw.replace(/[^\d]/g, '');
  if (!cleaned) return 0;
  return Number.parseInt(cleaned, 10) || 0;
}
