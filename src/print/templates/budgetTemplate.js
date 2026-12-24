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
    attached: true,
  });

  const clientBox = renderMetaBox(
    [
      { label: 'Razón Social', value: client.razonSocial || '—', span: 2, strong: true },
      { label: 'Teléfono', value: client.telefono || '—' },
      { label: 'Dirección', value: formatClientAddress(client), span: 2 },
      { label: 'CUIT', value: client.cuit || '—' },
      { label: 'Cond. IVA', value: client.iva ? `IVA ${client.iva}` : '—' },
      { label: 'Cond. de Venta', value: 'Productos' },
      { label: 'N.° Remito', value: order?.pickingOrder?.numRemito || '—' },
    ],
    { attached: true, columns: 3 }
  );

  return `
    <section class="print-document print-document--sheet">
      ${header}
      ${clientBox}
      <div class="doc-body">
        <table class="print-table">
          <thead>
            <tr>
              <th style="width:15%;">Código</th>
              <th class="center" style="width:7%;">Cant.</th>
              <th style="width:52%;">Descripción</th>
              <th class="num" style="width:13%;">P. Unitario</th>
              <th class="num" style="width:13%;">Importe</th>
            </tr>
          </thead>
          <tbody>
            ${rows || `<tr><td colspan="5" class="empty-state">Sin ítems para mostrar</td></tr>`}
          </tbody>
        </table>
      </div>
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
