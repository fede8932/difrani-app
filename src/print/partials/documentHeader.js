import { COMPANY_PROFILE } from '../config/companyProfile';
import { escapeHtml, formatDate, padZeros } from '../utils/formatters';

/**
 * Cabecera estándar de 3 columnas (Familias A, B y C) y variante compacta (Familia D).
 */
export function renderDocumentHeader({
  logoCompany = '',
  letter = '',
  letterSmall = false,
  codeText = '',
  title = '',
  number = '',
  date = '',
  isFiscal = false,
  ptoVenta = null,
  copyLabel = '',
  subtitle = '',
  attached = false,
}) {
  const ptoVtaFormatted =
    ptoVenta !== null && ptoVenta !== undefined && ptoVenta !== ''
      ? padZeros(ptoVenta, 5)
      : padZeros(COMPANY_PROFILE.ptoVentaDefault, 5);

  const fiscalDetails = isFiscal
    ? `<div class="doc-header__fiscal">
         <div><strong>CUIT:</strong> ${COMPANY_PROFILE.cuit} &nbsp;|&nbsp; <strong>Pto. Vta.:</strong> ${ptoVtaFormatted} &nbsp;|&nbsp; <strong>IIBB:</strong> ${COMPANY_PROFILE.iibb}</div>
         <div><strong>Inicio Act.:</strong> ${COMPANY_PROFILE.inicioActividades} &nbsp;|&nbsp; ${escapeHtml(COMPANY_PROFILE.condicionIva)}</div>
       </div>`
    : `<div class="doc-header__fiscal">
         <div><strong>CUIT:</strong> ${COMPANY_PROFILE.cuit}${subtitle ? ` &nbsp;|&nbsp; ${escapeHtml(subtitle)}` : ''}</div>
       </div>`;

  return `
    <header class="doc-header ${attached ? 'doc-header--attached' : ''}">
      <div class="doc-header__emitter">
        ${logoCompany ? `<img class="doc-header__logo" src="${logoCompany}" alt="${escapeHtml(COMPANY_PROFILE.nombreFantasia)}" />` : `<span class="doc-header__emitter-name">${escapeHtml(COMPANY_PROFILE.nombreFantasia)}</span>`}
        <div class="doc-header__emitter-info">
          <span class="doc-header__emitter-name">${escapeHtml(COMPANY_PROFILE.razonSocial)}</span>
          <div>${escapeHtml(COMPANY_PROFILE.direccion)}</div>
          <div>Tel: ${escapeHtml(COMPANY_PROFILE.telefono)} &nbsp;|&nbsp; ${escapeHtml(COMPANY_PROFILE.email)}</div>
        </div>
      </div>

      <div class="doc-header__letter-col">
        <div class="doc-header__letter-box ${letterSmall ? 'doc-header__letter-box--sm' : ''}">${escapeHtml(letter)}</div>
        ${codeText ? `<div class="doc-header__code">${escapeHtml(codeText)}</div>` : ''}
      </div>

      <div class="doc-header__meta">
        <div class="doc-header__title-row">
          <h1 class="doc-header__title">${escapeHtml(title)}</h1>
          ${copyLabel ? `<span class="doc-header__copy-badge">${escapeHtml(copyLabel)}</span>` : ''}
        </div>
        <div class="doc-header__meta-bar">
          ${number ? `<div class="doc-header__number">N.° ${escapeHtml(number)}</div>` : '<div></div>'}
          <div class="doc-header__date">Fecha: ${formatDate(date)}</div>
        </div>
        ${fiscalDetails}
      </div>
    </header>
  `;
}

/**
 * Cabecera compacta (~14mm) para documentos operativos y reportes multipágina (Familia D).
 */
export function renderCompactHeader({
  logoCompany = '',
  title = '',
  subtitle = '',
  number = '',
  date = new Date(),
  badge = '',
}) {
  return `
    <header class="doc-header doc-header--compact">
      <div class="doc-header__compact-left">
        ${logoCompany ? `<img class="doc-header__logo" src="${logoCompany}" alt="${escapeHtml(COMPANY_PROFILE.nombreFantasia)}" />` : ''}
        <div>
          <h1 class="doc-header__title" style="font-size: 10.5pt;">${escapeHtml(title)}</h1>
          <div class="doc-header__emitter-info">
            <strong>${escapeHtml(COMPANY_PROFILE.nombreFantasia)}</strong> — ${escapeHtml(COMPANY_PROFILE.direccion)} | Tel: ${escapeHtml(COMPANY_PROFILE.telefono)}
          </div>
          ${subtitle ? `<div class="doc-header__emitter-info">${escapeHtml(subtitle)}</div>` : ''}
        </div>
      </div>
      <div class="doc-header__compact-right">
        ${badge ? `<span class="doc-header__copy-badge">${escapeHtml(badge)}</span>` : ''}
        ${number ? `<div class="doc-header__number" style="font-size:9.5pt;">N.° ${escapeHtml(number)}</div>` : ''}
        <div class="doc-header__emitter-info"><strong>Fecha:</strong> ${formatDate(date)}</div>
      </div>
    </header>
  `;
}
