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
 * Familia B — Nota de Crédito de Presupuesto / Devolución (NCP).
 */
export function renderCreditNoteInternalDocument({
  movementData = {},
  client = {},
  items = [],
  description = '',
  logoCompany = '',
}) {
  let list = [];
  if (description && String(description).trim()) {
    list = [
      {
        product: { article: 'DESCUENTO', description: String(description).trim() },
        amount: 1,
        sellPrice: Number(movementData.total ?? 0),
      },
    ];
  } else if (safeArray(items).length > 0) {
    list = safeArray(items);
  } else {
    list = [
      {
        product: {
          article: 'DESCUENTO',
          description: `Nota de crédito por descuento aplicado — Comprobante: ${movementData.numComprobante || 'N/A'}`,
        },
        amount: 1,
        sellPrice: Number(movementData.total ?? 0),
      },
    ];
  }

  const rows = list
    .map((item) => {
      const qty = Number(item?.amount ?? 1);
      const unitPrice = Number(item?.sellPrice ?? 0);
      return `
        <tr>
          <td class="mono">${escapeHtml(item?.product?.article || 'DESCUENTO')}</td>
          <td class="center">${formatNumber(qty)}</td>
          <td class="desc-cell">${escapeHtml(item?.product?.description || 'Sin descripción')}</td>
          <td class="num">${formatCurrency(unitPrice)}</td>
          <td class="num">${formatCurrency(qty * unitPrice)}</td>
        </tr>`;
    })
    .join('');

  const total = Number(movementData.total ?? 0);

  const header = renderDocumentHeader({
    logoCompany,
    letter: 'NCP',
    letterSmall: true,
    codeText: 'No válido\ncomo factura',
    title: 'DEVOLUCIÓN / NC X',
    number: padZeros(movementData.numComprobante, 8),
    date: movementData.fecha,
    isFiscal: false,
    subtitle: 'Comprobante interno',
    attached: true,
  });

  const clientBox = renderMetaBox(
    [
      { label: 'Razón Social', value: client?.razonSocial || '—', span: 2, strong: true },
      { label: 'Teléfono', value: client?.telefono || '—' },
      { label: 'Dirección', value: formatClientAddress(client), span: 2 },
      { label: 'CUIT', value: client?.cuit || '—' },
      { label: 'Cond. IVA', value: client?.iva ? `IVA ${client.iva}` : '—', full: true },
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
            ${rows}
          </tbody>
        </table>
      </div>
      <footer class="doc-footer">
        <div class="doc-note">Documento no válido como factura. Emitido en concepto de devolución o ajuste interno.</div>
        ${renderTotalsBox([
          { label: 'Subtotal', value: total },
          { label: 'Total', value: total, isGrand: true },
        ])}
      </footer>
    </section>
  `;
}
