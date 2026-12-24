import { renderDocumentHeader } from '../partials/documentHeader';
import { renderMetaBox } from '../partials/clientInfoBox';
import { renderDeliverySignatureFooter } from '../partials/signatureFooter';
import {
  escapeHtml,
  formatClientAddress,
  formatNumber,
  formatSellerName,
  padZeros,
  safeArray,
} from '../utils/formatters';

/**
 * Familia B — Remito unificado (reemplaza RemBlase.js y billRProvis.js).
 * No muestra QR AFIP, logo AFIP ni CAE. Calcula automáticamente total de ítems y unidades.
 */
export function renderDeliveryNoteDocument({
  order = {},
  numRemito = '',
  items = [],
  date = new Date(),
  logoCompany = '',
  referenceLabel = '',
}) {
  const client = order?.client || {};
  const safeItems = safeArray(items);
  const totalItems = safeItems.length;
  const totalUnits = safeItems.reduce((acc, item) => acc + Number(item?.amount ?? 0), 0);

  const rows = safeItems
    .map((item) => {
      const qty = Number(item?.amount ?? 0);
      return `
        <tr>
          <td class="mono">${escapeHtml(item?.product?.article || '—')}</td>
          <td class="center bold">${formatNumber(qty)}</td>
          <td class="desc-cell">${escapeHtml(item?.product?.description || '—')}</td>
        </tr>`;
    })
    .join('');

  const header = renderDocumentHeader({
    logoCompany,
    letter: 'R',
    codeText: 'No válido\ncomo factura',
    title: 'REMITO',
    number: numRemito ? padZeros(numRemito, 8) : '',
    date,
    isFiscal: false,
    subtitle: referenceLabel || 'Documento de entrega de mercadería',
  });

  const clientBox = renderMetaBox([
    { label: 'Razón Social', value: client.razonSocial || '—', strong: true },
    { label: 'Teléfono', value: client.telefono || '—' },
    { label: 'Dirección', value: formatClientAddress(client), full: true },
    { label: 'Vendedor', value: formatSellerName(client.seller) },
    { label: 'CUIT', value: client.cuit || '—' },
  ]);

  return `
    <section class="print-document">
      ${header}
      ${clientBox}
      <table class="print-table">
        <thead>
          <tr>
            <th style="width:18%;">Código</th>
            <th class="center" style="width:10%;">Cant.</th>
            <th style="width:72%;">Descripción</th>
          </tr>
        </thead>
        <tbody>
          ${rows || `<tr><td colspan="3" class="empty-state">Sin ítems para mostrar</td></tr>`}
        </tbody>
      </table>
      ${renderDeliverySignatureFooter({ totalItems, totalUnits })}
    </section>
  `;
}
