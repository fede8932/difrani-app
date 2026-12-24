import { renderDocumentHeader } from '../partials/documentHeader';
import { renderMetaBox } from '../partials/clientInfoBox';
import { renderTotalsBox } from '../partials/totalsBox';
import {
  escapeHtml,
  formatCurrency,
  formatMultiDateString,
  padZeros,
} from '../utils/formatters';

function renderSinglePayReceipt(client, payData, logoCompany, copyLabel) {
  const {
    id,
    bancoCH,
    bancoTR,
    comprobanteVendedor,
    fechaCH,
    fechaCobro,
    montoCH = 0,
    montoEF = 0,
    montoTR = 0,
    numCheque,
    numOperation,
  } = payData || {};

  const ef = Number(montoEF || 0);
  const tr = Number(montoTR || 0);
  const ch = Number(montoCH || 0);
  const total = ef + tr + ch;

  const paymentRows = [];

  if (ef > 0) {
    paymentRows.push(`
      <tr>
        <td class="bold">Efectivo</td>
        <td>—</td>
        <td class="center">—</td>
        <td class="num">${formatCurrency(ef)}</td>
      </tr>`);
  }

  if (tr > 0) {
    const detail = [
      bancoTR ? `Banco: ${escapeHtml(bancoTR)}` : '',
      numOperation ? `Op.: ${escapeHtml(numOperation)}` : '',
    ]
      .filter(Boolean)
      .join(' | ');
    paymentRows.push(`
      <tr>
        <td class="bold">Transferencia</td>
        <td>${detail || '—'}</td>
        <td class="center">—</td>
        <td class="num">${formatCurrency(tr)}</td>
      </tr>`);
  }

  if (ch > 0) {
    const dates = [
      fechaCH ? `Emisión: ${formatMultiDateString(fechaCH)}` : '',
      fechaCobro ? `Cobro: ${formatMultiDateString(fechaCobro)}` : '',
    ]
      .filter(Boolean)
      .join(' / ');
    const detail = [
      bancoCH ? `Banco: ${escapeHtml(bancoCH)}` : '',
      numCheque ? `N.°: ${escapeHtml(numCheque)}` : '',
    ]
      .filter(Boolean)
      .join(' | ');
    paymentRows.push(`
      <tr>
        <td class="bold">Cheque(s)</td>
        <td>${detail || '—'}</td>
        <td class="center desc-cell">${dates || '—'}</td>
        <td class="num">${formatCurrency(ch)}</td>
      </tr>`);
  }

  const header = renderDocumentHeader({
    logoCompany,
    letter: 'DP',
    codeText: 'No válido\ncomo factura',
    title: 'DETALLE DE PAGO',
    number: id ? padZeros(id, 8) : '',
    date: new Date(),
    isFiscal: false,
    copyLabel,
    subtitle: 'Cobranza interna',
    attached: true,
  });

  const clientBox = renderMetaBox(
    [
      { label: 'Cliente', value: client?.razonSocial || '—', span: 2, strong: true },
      { label: 'CUIT', value: client?.cuit || '—' },
      {
        label: 'Comprobante de Vendedor',
        value: comprobanteVendedor || '—',
        full: true,
      },
    ],
    { dense: true, attached: true, columns: 3 }
  );

  return `
    <article class="print-document--half-sheet">
      ${header}
      ${clientBox}
      <div class="doc-body">
        <table class="print-table print-table--dense">
          <thead>
            <tr>
              <th style="width:17%;">Medio</th>
              <th style="width:37%;">Detalle / Banco / N.°</th>
              <th class="center" style="width:28%;">Fechas</th>
              <th class="num" style="width:18%;">Importe</th>
            </tr>
          </thead>
          <tbody>
            ${paymentRows.join('') || `<tr><td colspan="4" class="empty-state">Sin importes registrados</td></tr>`}
          </tbody>
        </table>
      </div>
      <div class="signature-footer" style="margin-top:2.5mm; padding-top:2mm; grid-template-columns: 1fr 60mm;">
        <div class="signature-text">
          Responsable: <span class="signature-line" style="min-width:45mm;"></span>
        </div>
        ${renderTotalsBox([{ label: 'Total Recibido', value: total, isGrand: true }])}
      </div>
    </article>
  `;
}

/**
 * Familia C — Detalle de Pago (Original + Duplicado aprovechando la hoja A4 completa).
 */
export function renderPayDetailDocument({
  client = {},
  payData = {},
  logoCompany = '',
  includeDuplicate = true,
}) {
  const original = renderSinglePayReceipt(client, payData, logoCompany, 'ORIGINAL');
  const duplicate = includeDuplicate
    ? `<hr class="cut-line" />${renderSinglePayReceipt(client, payData, logoCompany, 'DUPLICADO')}`
    : '';

  return `<section class="print-document ${includeDuplicate ? 'print-document--dual' : ''}">${original}${duplicate}</section>`;
}
