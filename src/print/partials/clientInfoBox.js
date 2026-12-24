import { escapeHtml } from '../utils/formatters';

/**
 * Renderiza un bloque de metadatos clave-valor en grid de 2 columnas (sin position: absolute).
 * @param {Array<{label: string, value: string, full?: boolean, strong?: boolean}>} fields
 * @param {object} [options]
 * @param {boolean} [options.dense]
 */
export function renderMetaBox(fields = [], options = {}) {
  const rows = fields
    .filter((f) => f && f.label)
    .map(
      (f) => `
        <div class="meta-field ${f.full ? 'meta-field--full' : ''}">
          <span class="meta-label">${escapeHtml(f.label)}:</span>
          <span class="meta-value ${f.strong ? 'meta-value--strong' : ''}">${escapeHtml(f.value ?? '—')}</span>
        </div>`
    )
    .join('');

  return `<section class="meta-box ${options.dense ? 'meta-box--dense' : ''}">${rows}</section>`;
}
