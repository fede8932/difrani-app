/**
 * Formateadores unificados para todos los documentos imprimibles.
 * Garantiza consistencia en moneda AR, fechas DD/MM/YYYY, numeración y tipos AFIP.
 */

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function padZeros(value, length) {
  const str = String(value ?? '').replace(/\D/g, '');
  return str.padStart(length, '0');
}

export function formatCurrency(value, includeSymbol = true) {
  const num = Number(value);
  const safe = Number.isFinite(num) ? num : 0;
  const formatted = safe.toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return includeSymbol ? `$ ${formatted}` : formatted;
}

export function formatNumber(value, decimals = 0) {
  const num = Number(value);
  const safe = Number.isFinite(num) ? num : 0;
  return safe.toLocaleString('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/**
 * Formatea cualquier fecha soportada (YYYYMMDD, ISO string, Date) a DD/MM/YYYY.
 */
export function formatDate(input) {
  if (!input) return '—';

  if (input instanceof Date && !Number.isNaN(input.getTime())) {
    const d = String(input.getDate()).padStart(2, '0');
    const m = String(input.getMonth() + 1).padStart(2, '0');
    const y = input.getFullYear();
    return `${d}/${m}/${y}`;
  }

  const str = String(input).trim();
  if (!str) return '—';

  // Formato AFIP YYYYMMDD
  if (/^\d{8}$/.test(str)) {
    const y = str.slice(0, 4);
    const m = str.slice(4, 6);
    const d = str.slice(6, 8);
    return `${d}/${m}/${y}`;
  }

  // Formato DD-MM-YYYY o DD/MM/YYYY ya legible
  if (/^\d{2}[-/]\d{2}[-/]\d{4}$/.test(str)) {
    return str.replace(/-/g, '/');
  }

  // Fecha ISO u otros strings parseables
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    // Usar UTC cuando viene como fecha ISO pura (YYYY-MM-DD o T00:00:00) para evitar desfase de zona horaria
    const isDateOnly = /^\d{4}-\d{2}-\d{2}(T00:00:00(\.000)?Z?)?$/.test(str);
    const d = String(isDateOnly ? parsed.getUTCDate() : parsed.getDate()).padStart(2, '0');
    const m = String((isDateOnly ? parsed.getUTCMonth() : parsed.getMonth()) + 1).padStart(2, '0');
    const y = isDateOnly ? parsed.getUTCFullYear() : parsed.getFullYear();
    return `${d}/${m}/${y}`;
  }

  return escapeHtml(str);
}

export function formatVoucherNumber(ptoVta, nroCbte) {
  const num = padZeros(nroCbte, 8);
  if (ptoVta === null || ptoVta === undefined || ptoVta === '') {
    return num;
  }
  return `${padZeros(ptoVta, 5)}-${num}`;
}

/**
 * Mapeo completo de tipos de comprobante AFIP (Facturas y Notas de Crédito).
 */
const AFIP_VOUCHER_MAP = {
  1: { letter: 'A', code: '001', label: 'FACTURA' },
  2: { letter: 'A', code: '002', label: 'NOTA DE DÉBITO' },
  3: { letter: 'A', code: '003', label: 'NOTA DE CRÉDITO' },
  6: { letter: 'B', code: '006', label: 'FACTURA' },
  7: { letter: 'B', code: '007', label: 'NOTA DE DÉBITO' },
  8: { letter: 'B', code: '008', label: 'NOTA DE CRÉDITO' },
  11: { letter: 'C', code: '011', label: 'FACTURA' },
  12: { letter: 'C', code: '012', label: 'NOTA DE DÉBITO' },
  13: { letter: 'C', code: '013', label: 'NOTA DE CRÉDITO' },
  19: { letter: 'E', code: '019', label: 'FACTURA' },
  20: { letter: 'E', code: '020', label: 'NOTA DE DÉBITO' },
  21: { letter: 'E', code: '021', label: 'NOTA DE CRÉDITO' },
};

export function getAfipVoucherMeta(cbteTipo, fallbackLabel = 'COMPROBANTE') {
  const key = Number(cbteTipo);
  if (AFIP_VOUCHER_MAP[key]) {
    return AFIP_VOUCHER_MAP[key];
  }
  return {
    letter: 'B',
    code: padZeros(cbteTipo || 0, 3),
    label: fallbackLabel,
  };
}

export function formatClientAddress(client) {
  if (!client) return '—';
  const street = [client.calle, client.altura].filter(Boolean).join(' ').trim();
  const city = client.localidad ? client.localidad.trim() : '';
  const combined = [street, city].filter(Boolean).join(', ');
  return combined || '—';
}

export function formatSellerName(seller) {
  const user = seller?.user;
  if (!user) return '—';
  const name = [user.lastName, user.firstName || user.name]
    .filter(Boolean)
    .join(' ')
    .trim();
  return name || '—';
}

export function formatMultiDateString(input) {
  if (!input) return '—';
  return String(input)
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => formatDate(part))
    .join(' | ') || '—';
}

export function safeArray(value) {
  return Array.isArray(value) ? value : [];
}
