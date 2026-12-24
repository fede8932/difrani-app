import { renderCompactHeader } from '../partials/documentHeader';
import { renderMetaBox } from '../partials/clientInfoBox';
import { renderOperatorSignatureFooter } from '../partials/signatureFooter';
import {
  escapeHtml,
  formatNumber,
  padZeros,
  safeArray,
} from '../utils/formatters';

/**
 * Familia D — Nota de Pedido / Picking (NP).
 * Cabecera compacta, checkbox de control, localización y cantidad destacadas,
 * paginación fluida nativa y logo cacheado en base64.
 */
export function renderPickingOrderDocument({
  pickingOrder = {},
  logoCompany = '',
}) {
  const order = pickingOrder?.purchaseOrder || {};
  const client = order?.client || {};
  const items = safeArray(order?.purchaseOrderItems);
  const totalUnits = items.reduce((acc, i) => acc + Number(i?.amount ?? 0), 0);

  const rows = items
    .map((item) => {
      const qty = Number(item?.amount ?? 0);
      return `
        <tr>
          <td class="center"><span class="checkbox-cell"></span></td>
          <td class="mono">${escapeHtml(item?.product?.article || '—')}</td>
          <td class="center"><span class="location-tag">${escapeHtml(item?.product?.location || '—')}</span></td>
          <td class="center bold" style="font-size:8.6pt;">${formatNumber(qty)}</td>
          <td>${escapeHtml(item?.product?.brand?.name || '—')}</td>
          <td class="desc-cell">${escapeHtml(item?.product?.description || '—')}</td>
        </tr>`;
    })
    .join('');

  const header = renderCompactHeader({
    logoCompany,
    title: 'NOTA DE PEDIDO (PICKING)',
    subtitle: 'No válido como factura — Preparación de depósito',
    number: pickingOrder?.id ? padZeros(pickingOrder.id, 6) : '',
    date: pickingOrder?.createdAt,
    badge: 'NP',
  });

  const metaBox = renderMetaBox(
    [
      { label: 'Cliente', value: client?.razonSocial || '—', strong: true },
      { label: 'Orden de Venta', value: order?.numero || '—', strong: true },
      { label: 'Responsable', value: '______________________' },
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
            <th class="center" style="width:5%;">OK</th>
            <th style="width:13%;">Código</th>
            <th class="center" style="width:11%;">Ubicación</th>
            <th class="center" style="width:7%;">Cant.</th>
            <th style="width:15%;">Marca</th>
            <th style="width:49%;">Descripción</th>
          </tr>
        </thead>
        <tbody>
          ${rows || `<tr><td colspan="6" class="empty-state">Sin ítems para preparar</td></tr>`}
        </tbody>
      </table>
      ${renderOperatorSignatureFooter({
        label: 'Firma responsable',
        summaryText: `Total ítems: ${formatNumber(items.length)}  |  Total unidades: ${formatNumber(totalUnits)}`,
      })}
    </section>
  `;
}
