import { COMPANY_PROFILE } from '../config/companyProfile';
import { renderDocumentHeader } from '../partials/documentHeader';
import { renderMetaBox } from '../partials/clientInfoBox';
import { renderAfipBlock } from '../partials/afipFooter';
import { renderTotalsBox } from '../partials/totalsBox';
import {
  escapeHtml,
  formatClientAddress,
  formatCurrency,
  formatNumber,
  formatVoucherNumber,
  getAfipVoucherMeta,
  safeArray,
} from '../utils/formatters';

/**
 * Familia A — Factura Fiscal AFIP (A / B / C / E).
 * Usa los valores fiscales reales enviados por API (PtoVta, ImpNeto, ImpIVA, ImpTotal).
 */
export function renderInvoiceDocument({
  billData = {},
  order = {},
  items = [],
  qrDataUrl = '',
  logoCompany = '',
  logoAfip = '',
  copyLabel = 'ORIGINAL',
}) {
  const client = order?.client || {};
  const meta = getAfipVoucherMeta(billData.CbteTipo, 'FACTURA');
  const ptoVta = billData.PtoVta ?? COMPANY_PROFILE.ptoVentaDefault;
  const voucherNumber = formatVoucherNumber(ptoVta, billData.CbteDesde);

  const impNeto = Number(billData.ImpNeto ?? 0);
  const impIva =
    billData.ImpIVA !== undefined && billData.ImpIVA !== null
      ? Number(billData.ImpIVA)
      : meta.letter === 'A' || meta.letter === 'B'
      ? impNeto * 0.21
      : 0;
  const impTotal =
    billData.ImpTotal !== undefined && billData.ImpTotal !== null
      ? Number(billData.ImpTotal)
      : impNeto + impIva;
  const impExempt = Number(billData.ImpTotConc ?? 0);

  const rows = safeArray(items)
    .map((item) => {
      const qty = Number(item?.amount ?? 0);
      const unitPrice = Number(item?.sellPrice ?? 0);
      const lineTotal = qty * unitPrice;
      return `
        <tr>
          <td class="mono">${escapeHtml(item?.product?.article || '—')}</td>
          <td class="center">${formatNumber(qty)}</td>
          <td class="desc-cell">${escapeHtml(item?.product?.description || '—')}</td>
          <td class="num">${formatCurrency(unitPrice)}</td>
          <td class="num">${formatCurrency(lineTotal)}</td>
        </tr>`;
    })
    .join('');

  const totalRows = [];
  if (meta.letter === 'E' || meta.letter === 'C') {
    totalRows.push({ label: 'Subtotal', value: impTotal });
  } else {
    totalRows.push({ label: 'Subtotal Neto', value: impNeto });
    if (impExempt > 0) {
      totalRows.push({ label: 'No Gravado / Exento', value: impExempt });
    }
    if (impIva > 0) {
      totalRows.push({ label: 'IVA', value: impIva });
    }
  }
  totalRows.push({ label: 'Total', value: impTotal, isGrand: true });

  const header = renderDocumentHeader({
    logoCompany,
    letter: meta.letter,
    codeText: `COD. ${meta.code}`,
    title: meta.label,
    number: voucherNumber,
    date: billData.CbteFch,
    isFiscal: true,
    ptoVenta: ptoVta,
    copyLabel,
    attached: true,
  });

  const clientBox = renderMetaBox(
    [
      { label: 'Razón Social', value: client.razonSocial || '—', span: 2, strong: true },
      { label: 'CUIT', value: client.cuit || '—' },
      { label: 'Dirección', value: formatClientAddress(client), span: 2 },
      { label: 'Cond. IVA', value: client.iva ? `IVA ${client.iva}` : '—' },
      { label: 'Cond. de Venta', value: 'Contado' },
      { label: 'N.° Remito', value: voucherNumber },
    ],
    { attached: true, columns: 3 }
  );

  const afipFooter = renderAfipBlock({
    qrDataUrl,
    logoAfip,
    cae: billData.CodAutorizacion,
    caeVto: billData.FchVto,
  });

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
        ${afipFooter}
        ${renderTotalsBox(totalRows)}
      </footer>
    </section>
  `;
}
