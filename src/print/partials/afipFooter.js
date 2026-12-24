import { COMPANY_PROFILE } from '../config/companyProfile';
import { escapeHtml, formatDate } from '../utils/formatters';

/**
 * Bloque fiscal AFIP compacto (QR 23mm + logo AFIP + CAE + Vto. CAE + leyenda legal).
 */
export function renderAfipBlock({ qrDataUrl = '', logoAfip = '', cae = '', caeVto = '' }) {
  return `
    <div class="afip-block">
      <div class="afip-block__top">
        ${qrDataUrl ? `<img class="afip-block__qr" src="${qrDataUrl}" alt="QR AFIP" />` : ''}
        <div>
          ${logoAfip ? `<img class="afip-block__logo" src="${logoAfip}" alt="AFIP" />` : ''}
          <div class="afip-block__cae">
            <div><strong>Comprobante Autorizado</strong></div>
            <div>CAE: <strong>${escapeHtml(cae || '—')}</strong></div>
            <div>Vto. CAE: <strong>${formatDate(caeVto)}</strong></div>
          </div>
        </div>
      </div>
      <div class="afip-block__legend">${escapeHtml(COMPANY_PROFILE.leyendaAfip)}</div>
    </div>
  `;
}
