import { renderDocumentHeader } from '../partials/documentHeader';
import { renderMetaBox } from '../partials/clientInfoBox';
import { renderTotalsBox } from '../partials/totalsBox';
import {
  escapeHtml,
  formatClientAddress,
  formatCurrency,
  formatNumber,
  padZeros,
  safeArray,
} from '../utils/formatters';

/**
 * Familia B — Presupuesto no fiscal (P).
 * Elimina zoom: 0.85, alturas fijas y truncamiento de descripciones.
 */
export function renderBudgetDocument({
  movementData = {},
  order = {},
  items = [],
  logoCompany = '',
}) {
  const client = order?.client || {};
  const safeItems = safeArray(items);
  const subTotal = safeItems.reduce(
    (acc, item) => acc + Number(item?.amount ?? 0) * Number(item?.sellPrice ?? 0),
    0
  );

  const rows = safeItems
    .map((item) => {
      const qty = Number(item?.amount ?? 0);
      const unitPrice = Number(item?.sellPrice ?? 0);
      return `
        <tr>
          <td class="mono">${escapeHtml(item?.product?.article || '—')}</td>
          <td class="center">${formatNumber(qty)}</td>
          <td class="desc-cell">${escapeHtml(item?.product?.description || '—')}</td>
          <td class="num">${formatCurrency(unitPrice)}</td>
          <td class="num">${formatCurrency(qty * unitPrice)}</td>
        </tr>`;
    })
    .join('');

  const header = renderDocumentHeader({
    logoCompany,
    letter: 'P',
    codeText: 'No válido\ncomo factura',
    title: 'PRESUPUESTO',
    number: padZeros(movementData.numComprobante, 8),
    date: movementData.fecha,
    isFiscal: false,
    subtitle: 'Documento comercial interno',
  });

  const clientBox = renderMetaBox([
    { label: 'Razón Social', value: client.razonSocial || '—', strong: true },
    { label: 'Teléfono', value: client.telefono || '—' },
    { label: 'Dirección', value: formatClientAddress(client), full: true },
    { label: 'Cond. IVA', value: client.iva ? `IVA ${client.iva}` : '—' },
    { label: 'CUIT', value: client.cuit || '—' },
    { label: 'Cond. de Venta', value: 'Productos' },
    { label: 'N.° Remito', value: order?.pickingOrder?.numRemito || '—' },
  ]);

  return `
    <section class="print-document">
      ${header}
      ${clientBox}
      <table class="print-table">
        <thead>
          <tr>
            <th style="width:16%;">Código</th>
            <th class="center" style="width:8%;">Cant.</th>
            <th style="width:48%;">Descripción</th>
            <th class="num" style="width:14%;">P. Unitario</th>
            <th class="num" style="width:14%;">Importe</th>
          </tr>
        </thead>
        <tbody>
          ${rows || `<tr><td colspan="5" class="empty-state">Sin ítems para mostrar</td></tr>`}
        </tbody>
      </table>
      <footer class="doc-footer">
        <div class="doc-note">
          Documento no válido como factura. Los precios expresados corresponden al momento de emisión del presupuesto.
        </div>
        ${renderTotalsBox([
          { label: 'Subtotal', value: subTotal },
          { label: 'Total', value: subTotal, isGrand: true },
        ])}
      </footer>
    </section>
  `;
}
