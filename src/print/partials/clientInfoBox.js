import { escapeHtml } from '../utils/formatters';

/**
 * Renderiza un bloque de metadatos clave-valor en grid de 2 o 3 columnas.
 * @param {Array<{label: string, value: string, full?: boolean, span?: number, strong?: boolean}>} fields
 * @param {object} [options]
 * @param {boolean} [options.dense]
 * @param {boolean} [options.attached]
 * @param {2|3} [options.columns]
 */
export function renderMetaBox(fields = [], options = {}) {
  const classes = ['meta-box'];
  if (options.dense) classes.push('meta-box--dense');
  if (options.attached) classes.push('meta-box--attached');
  if (options.columns === 3) classes.push('meta-box--cols-3');

  const rows = fields
    .filter((f) => f && f.label)
    .map((f) => {
      const spanClass = f.full
        ? 'meta-field--full'
        : f.span === 2
        ? 'meta-field--span-2'
        : '';
      return `
        <div class="meta-field ${spanClass}">
          <span class="meta-label">${escapeHtml(f.label)}:</span>
          <span class="meta-value ${f.strong ? 'meta-value--strong' : ''}">${escapeHtml(f.value ?? '—')}</span>
        </div>`;
    })
    .join('');

  return `<section class="${classes.join(' ')}">${rows}</section>`;
}
