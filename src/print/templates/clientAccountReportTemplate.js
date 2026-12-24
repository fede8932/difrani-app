import { renderCompactHeader } from '../partials/documentHeader';
import { renderMetaBox } from '../partials/clientInfoBox';
import { renderTotalsBox } from '../partials/totalsBox';
import {
  escapeHtml,
  formatCurrency,
  formatDate,
  formatNumber,
  safeArray,
} from '../utils/formatters';

function getMovementLabel(item) {
  if (item?.type == 0) {
    return item?.billType == 0 ? 'Presupuesto' : 'Factura';
  }
  if (item?.type == 1) return 'Nota de Crédito';
  if (item?.type == 3) return 'Nota de Crédito X';
  if (item?.type == 2) return 'Pago';
  if (item?.type == 4) return 'Nota de Débito';
  return 'Movimiento';
}

/**
 * Familia D — Resumen de Cuenta Corriente de Cliente.
 */
export function renderClientAccountReportDocument({
  data = {},
  logoCompany = '',
}) {
  const { saldo = 0, client = {}, movements = [] } = data || {};
  const safeMovs = safeArray(movements);

  const rows = safeMovs
    .map((item) => {
      const total = Number(item?.total ?? 0);
      const hasSaldoPend = item?.saldoPend !== null && item?.saldoPend !== undefined;
      const pend = hasSaldoPend ? Number(item.saldoPend) : total;
      const isPartial = hasSaldoPend && pend !== total;
      return `
        <tr>
          <td class="center">${formatDate(item?.fecha)}</td>
          <td class="center mono">${escapeHtml(item?.numComprobante || '—')}</td>
          <td>${escapeHtml(getMovementLabel(item))}</td>
          <td class="num">${formatCurrency(total)}</td>
          <td class="num">${formatCurrency(pend)}${isPartial ? ' <span class="muted">(P)</span>' : ''}</td>
        </tr>`;
    })
    .join('');

  const header = renderCompactHeader({
    logoCompany,
    title: 'RESUMEN DE CUENTA CORRIENTE',
    subtitle: 'Estado de comprobantes y saldos pendientes',
    date: new Date(),
    badge: 'RESUMEN',
  });

  const metaBox = renderMetaBox(
    [
      { label: 'Razón Social', value: client?.razonSocial || '—', span: 2, strong: true },
      { label: 'CUIT', value: client?.cuit || '—' },
      { label: 'Cond. IVA', value: client?.iva ? `IVA ${client.iva}` : '—', span: 2 },
      { label: 'Movimientos', value: formatNumber(safeMovs.length) },
    ],
    { dense: true, columns: 3 }
  );

  return `
    <section class="print-document">
      ${header}
      ${metaBox}
      <table class="print-table print-table--dense">
        <thead>
          <tr>
            <th class="center" style="width:14%;">Fecha</th>
            <th class="center" style="width:20%;">Comprobante</th>
            <th style="width:26%;">Concepto</th>
            <th class="num" style="width:20%;">Importe</th>
            <th class="num" style="width:20%;">Pendiente</th>
          </tr>
        </thead>
        <tbody>
          ${rows || `<tr><td colspan="5" class="empty-state">No hay movimientos registrados</td></tr>`}
        </tbody>
      </table>
      <footer class="doc-footer">
        <div class="doc-note">
          <strong>(P)</strong> Indica comprobante con pago parcial imputado.
        </div>
        ${renderTotalsBox([{ label: 'Total Adeudado', value: saldo, isGrand: true }])}
      </footer>
    </section>
  `;
}
