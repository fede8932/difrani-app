import { renderCompactHeader } from '../partials/documentHeader';
import {
  escapeHtml,
  formatCurrency,
  formatDate,
  formatNumber,
  safeArray,
} from '../utils/formatters';

/**
 * Familia D — Reporte de Cuentas Corrientes por Vendedor.
 * HTML válido (corrige tags h5/h1 desparejados), KPIs globales y encabezados no huérfanos.
 */
export function renderSellerAccountsReportDocument({
  cuil = '',
  name = '',
  lastName = '',
  clients = [],
  logoCompany = '',
}) {
  const activeClients = safeArray(clients).filter(
    (c) => Number(c?.currentAcount?.resume ?? 0) < -0.5
  );

  const totalDebt = activeClients.reduce(
    (acc, c) => acc + Number(c?.currentAcount?.resume ?? 0),
    0
  );

  const sections = activeClients
    .map((c) => {
      let totalFacturas = 0;
      let totalNotasCredito = 0;

      const movRows = safeArray(c?.currentAcount?.movements)
        .map((m) => {
          const hasSaldoPend = m?.saldoPend !== null && m?.saldoPend !== undefined;
          const monto = Number(hasSaldoPend ? m.saldoPend : m?.total ?? 0);
          const partial = hasSaldoPend && Number(m.saldoPend) !== Number(m?.total);

          let factCell = '';
          let ncCell = '';

          if (m?.type == 0) {
            totalFacturas += monto;
            factCell = `${formatCurrency(monto)}${partial ? ' <span class="muted">(P)</span>' : ''}`;
          } else if (m?.type == 1 || m?.type == 3) {
            totalNotasCredito += monto;
            ncCell = formatCurrency(monto);
          }

          return `
            <tr>
              <td class="center">${formatDate(m?.fecha)}</td>
              <td class="center mono">${escapeHtml(m?.numComprobante || '—')}</td>
              <td class="num">${factCell}</td>
              <td class="num">${ncCell}</td>
            </tr>`;
        })
        .join('');

      return `
        <div class="report-section">
          <h2 class="section-header">Cliente: ${escapeHtml(c?.razonSocial || '—')}</h2>
          <table class="print-table print-table--dense">
            <thead>
              <tr>
                <th class="center" style="width:18%;">Fecha</th>
                <th class="center" style="width:26%;">Comprobante</th>
                <th class="num" style="width:28%;">Factura / Presupuesto</th>
                <th class="num" style="width:28%;">Nota de Crédito</th>
              </tr>
            </thead>
            <tbody>
              ${movRows || `<tr><td colspan="4" class="empty-state">Sin movimientos pendientes</td></tr>`}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="2">Totales</td>
                <td class="num">${formatCurrency(totalFacturas)}</td>
                <td class="num">${formatCurrency(totalNotasCredito)}</td>
              </tr>
              <tr>
                <td colspan="3">Saldo general del cliente</td>
                <td class="num">${formatCurrency(c?.currentAcount?.resume ?? 0)}</td>
              </tr>
            </tfoot>
          </table>
        </div>`;
    })
    .join('');

  const header = renderCompactHeader({
    logoCompany,
    title: 'REPORTE DE CTAS. CTES. POR VENDEDOR',
    subtitle: `Vendedor: ${name} ${lastName} ${cuil ? `(CUIL: ${cuil})` : ''}`.trim(),
    date: new Date(),
    badge: 'REPORTE',
  });

  const metricsBar = `
    <div class="metrics-bar">
      <div class="metrics-bar__item">
        <span class="metrics-bar__label">Clientes con saldo</span>
        <span class="metrics-bar__value">${formatNumber(activeClients.length)}</span>
      </div>
      <div class="metrics-bar__item">
        <span class="metrics-bar__label">Saldo total cartera</span>
        <span class="metrics-bar__value">${formatCurrency(totalDebt)}</span>
      </div>
    </div>
  `;

  return `
    <section class="print-document">
      ${header}
      ${metricsBar}
      ${sections || `<div class="empty-state">No hay clientes con saldo pendiente para este vendedor.</div>`}
      <div class="doc-note"><strong>(P)</strong> Indica comprobante con saldo pendiente parcial.</div>
    </section>
  `;
}
