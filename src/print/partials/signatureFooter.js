import { escapeHtml, formatNumber } from '../utils/formatters';

/**
 * Bloque de recepción y conformidad para remitos (sin QR ni leyenda AFIP).
 */
export function renderDeliverySignatureFooter({ totalItems = 0, totalUnits = 0 }) {
  return `
    <footer class="signature-footer">
      <div class="signature-text">
        <div>Recibí conforme la cantidad de <span class="signature-line signature-line--short"></span> bultos sin anomalías en envoltorio.</div>
        <div>Firma: <span class="signature-line"></span> &nbsp; Aclaración: <span class="signature-line signature-line--short" style="min-width:28mm;"></span> &nbsp; Fecha: <span class="signature-line signature-line--short"></span></div>
      </div>
      <table class="totals-box">
        <tbody>
          <tr>
            <td>Total ítems</td>
            <td>${formatNumber(totalItems)}</td>
          </tr>
          <tr class="totals-box__grand">
            <td>Total unidades</td>
            <td>${formatNumber(totalUnits)}</td>
          </tr>
        </tbody>
      </table>
    </footer>
  `;
}

/**
 * Bloque simple de responsable / firma para documentos operativos (Picking / Control).
 */
export function renderOperatorSignatureFooter({
  label = 'Firma responsable',
  summaryText = '',
}) {
  return `
    <footer class="signature-footer" style="grid-template-columns: 1fr auto;">
      <div class="signature-text">
        ${summaryText ? `<strong>${escapeHtml(summaryText)}</strong>` : '&nbsp;'}
      </div>
      <div class="signature-text" style="text-align:right;">
        <span>${escapeHtml(label)}:</span>
        <span class="signature-line"></span>
      </div>
    </footer>
  `;
}
