import { renderDocumentHeader } from '../partials/documentHeader';
import { renderMetaBox } from '../partials/clientInfoBox';
import { renderTotalsBox } from '../partials/totalsBox';
import {
  escapeHtml,
  formatClientAddress,
  formatCurrency,
  padZeros,
} from '../utils/formatters';

/**
 * Familia B — Nota de Débito (ND).
 * Reemplaza placeholders de San Jorge por el perfil institucional único.
 */
export function renderDebitNoteDocument({
  debitNoteData = {},
  client = {},
  logoCompany = '',
}) {
  const total = Number(debitNoteData.total ?? 0);
  const iva = Number(debitNoteData.iva ?? 0);
  const subtotal = total - iva;

  const header = renderDocumentHeader({
    logoCompany,
    letter: 'ND',
    letterSmall: true,
    codeText: 'No válido\ncomo factura',
    title: 'NOTA DE DÉBITO',
    number: padZeros(debitNoteData.numComprobante, 8),
    date: debitNoteData.fecha,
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

  const totalRows = [{ label: 'Subtotal', value: subtotal }];
  if (iva > 0) {
    totalRows.push({ label: 'IVA', value: iva });
  }
  totalRows.push({ label: 'Total', value: total, isGrand: true });

  return `
    <section class="print-document print-document--sheet">
      ${header}
      ${clientBox}
      <div class="doc-body">
        <table class="print-table">
          <thead>
            <tr>
              <th style="width:55%;">Descripción</th>
              <th class="num" style="width:15%;">Importe</th>
              <th class="num" style="width:15%;">IVA</th>
              <th class="num" style="width:15%;">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="desc-cell">${escapeHtml(debitNoteData.descripcion || '—')}</td>
              <td class="num">${formatCurrency(subtotal)}</td>
              <td class="num">${formatCurrency(iva)}</td>
              <td class="num">${formatCurrency(total)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <footer class="doc-footer">
        <div class="doc-note">Documento no válido como factura.</div>
        ${renderTotalsBox(totalRows)}
      </footer>
    </section>
  `;
}
