import { renderCompactHeader } from '../partials/documentHeader';
import { renderMetaBox } from '../partials/clientInfoBox';
import { renderTotalsBox } from '../partials/totalsBox';
import {
  escapeHtml,
  formatClientAddress,
  formatCurrency,
  formatDate,
  safeArray,
} from '../utils/formatters';

/**
 * Familia D — Resumen de Comisiones / Liquidación de Vendedor.
 */
export function renderCommissionResumeDocument({
  resume = {},
  includeDetail = true,
  logoCompany = '',
}) {
  const seller = resume?.seller || {};
  const user = seller?.user || {};
  const items = includeDetail ? safeArray(resume?.registros) : [];

  const rows = items
    .map(
      (item) => `
        <tr>
          <td class="center">${formatDate(item?.fecha)}</td>
          <td>${escapeHtml(item?.cliente || '—')}</td>
          <td>${escapeHtml(item?.concepto || '—')}</td>
          <td class="num">${formatCurrency(item?.monto ?? 0)}</td>
          <td class="num">${formatCurrency(item?.comision ?? 0)}</td>
        </tr>`
    )
    .join('');

  const header = renderCompactHeader({
    logoCompany,
    title: 'LIQUIDACIÓN DE COMISIONES',
    subtitle: includeDetail ? 'Detalle de operaciones liquidadas' : 'Resumen consolidado sin detalle',
    date: new Date(),
    badge: 'COMISIONES',
  });

  const metaBox = renderMetaBox(
    [
      { label: 'Vendedor', value: `${user.name || ''} ${user.lastName || ''}`.trim() || '—', span: 2, strong: true },
      { label: 'CUIL', value: seller?.cuil || '—' },
      { label: 'Dirección', value: formatClientAddress(seller), full: true },
    ],
    { dense: true, columns: 3 }
  );

  const tableHtml = includeDetail
    ? `<table class="print-table print-table--dense">
        <thead>
          <tr>
            <th class="center" style="width:13%;">Fecha</th>
            <th style="width:31%;">Cliente</th>
            <th style="width:24%;">Concepto</th>
            <th class="num" style="width:16%;">Subtotal</th>
            <th class="num" style="width:16%;">Comisión</th>
          </tr>
        </thead>
        <tbody>
          ${rows || `<tr><td colspan="5" class="empty-state">Sin movimientos en esta liquidación</td></tr>`}
        </tbody>
      </table>`
    : `<div class="empty-state" style="border:0.5pt solid var(--pt-border-subtle); margin-bottom:3mm;">Resumen generado sin detalle de operaciones.</div>`;

  return `
    <section class="print-document">
      ${header}
      ${metaBox}
      ${tableHtml}
      <footer class="doc-footer">
        <div class="doc-note">Documento interno de liquidación de comisiones.</div>
        ${renderTotalsBox([
          { label: 'Total Vendido', value: resume?.subTotal ?? 0 },
          { label: 'Total Comisión', value: resume?.comision ?? 0, isGrand: true },
        ])}
      </footer>
    </section>
  `;
}
