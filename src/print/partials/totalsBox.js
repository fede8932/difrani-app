import { escapeHtml, formatCurrency } from '../utils/formatters';

/**
 * Renderiza la caja de totales alineada a la derecha.
 * @param {Array<{label: string, value: number|string, isGrand?: boolean, isRaw?: boolean}>} rows
 */
export function renderTotalsBox(rows = []) {
  const trs = rows
    .filter(Boolean)
    .map((row) => {
      const display = row.isRaw ? escapeHtml(row.value) : formatCurrency(row.value);
      return `
        <tr class="${row.isGrand ? 'totals-box__grand' : ''}">
          <td>${escapeHtml(row.label)}</td>
          <td>${display}</td>
        </tr>`;
    })
    .join('');

  return `<table class="totals-box"><tbody>${trs}</tbody></table>`;
}
