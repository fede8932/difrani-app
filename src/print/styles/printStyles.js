/**
 * Sistema de diseño CSS unificado para documentos imprimibles (CSS Paged Media).
 * Unidades físicas (pt / mm), paleta monocromática B&N safe y paginación fluida.
 */
export const PRINT_STYLES = `
  @page {
    size: A4 portrait;
    margin: 10mm 10mm 12mm 10mm;
  }

  @page compact {
    size: A5 landscape;
    margin: 8mm 10mm;
  }

  :root {
    --pt-ink: #111827;
    --pt-muted: #4b5563;
    --pt-border-strong: #1f2937;
    --pt-border-subtle: #d1d5db;
    --pt-surface-subtle: #f3f4f6;
    --pt-surface-strong: #e5e7eb;
    --pt-font: 'Inter', 'Helvetica Neue', Helvetica, Arial, sans-serif;
    --pt-mono: 'Consolas', 'Courier New', monospace;
  }

  * {
    box-sizing: border-box;
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }

  html, body {
    margin: 0;
    padding: 0;
    font-family: var(--pt-font);
    font-size: 8.5pt;
    color: var(--pt-ink);
    line-height: 1.28;
    background: #ffffff;
  }

  /* Separación entre comprobantes dentro de un mismo lote */
  .print-document {
    width: 100%;
    margin: 0;
    padding: 0;
  }

  .print-document + .print-document {
    break-before: page;
    page-break-before: always;
  }

  .print-document--compact {
    page: compact;
  }

  .print-document--half-sheet {
    page-break-inside: avoid;
    break-inside: avoid;
  }

  .cut-line {
    border: none;
    border-top: 0.75pt dashed var(--pt-muted);
    margin: 8mm 0;
    position: relative;
    text-align: center;
  }

  .cut-line::after {
    content: '✂ CORTAR AQUÍ — DUPLICADO';
    display: inline-block;
    position: relative;
    top: -6pt;
    background: #fff;
    padding: 0 6pt;
    font-size: 6.5pt;
    color: var(--pt-muted);
    letter-spacing: 0.05em;
  }

  /* ---------------- CABECERA (Familias A, B y C) ---------------- */
  .doc-header {
    display: grid;
    grid-template-columns: 1fr 18mm 1fr;
    align-items: stretch;
    border: 1pt solid var(--pt-border-strong);
    margin-bottom: 4mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .doc-header__emitter {
    padding: 3mm 4mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.5mm;
  }

  .doc-header__logo {
    max-width: 44mm;
    max-height: 13mm;
    width: auto;
    height: auto;
    object-fit: contain;
    display: block;
  }

  .doc-header__emitter-info {
    font-size: 7.2pt;
    color: var(--pt-muted);
    line-height: 1.35;
  }

  .doc-header__emitter-name {
    font-size: 8.5pt;
    font-weight: 700;
    color: var(--pt-ink);
    display: block;
  }

  .doc-header__letter-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    border-left: 1pt solid var(--pt-border-strong);
    border-right: 1pt solid var(--pt-border-strong);
    padding: 2mm 1mm;
    background: var(--pt-surface-subtle);
  }

  .doc-header__letter-box {
    font-size: 24pt;
    font-weight: 700;
    line-height: 1;
    color: var(--pt-ink);
    text-align: center;
  }

  .doc-header__letter-box--sm {
    font-size: 16pt;
    padding-top: 2mm;
  }

  .doc-header__code {
    font-size: 6pt;
    font-weight: 600;
    color: var(--pt-muted);
    text-align: center;
    text-transform: uppercase;
    margin-top: 1.5mm;
    line-height: 1.15;
  }

  .doc-header__meta {
    padding: 3mm 4mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1.2mm;
  }

  .doc-header__title-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 2mm;
  }

  .doc-header__title {
    font-size: 12pt;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    margin: 0;
  }

  .doc-header__copy-badge {
    font-size: 6.5pt;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    border: 0.75pt solid var(--pt-border-strong);
    padding: 0.5mm 2mm;
    color: var(--pt-ink);
  }

  .doc-header__number {
    font-size: 11pt;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.02em;
  }

  .doc-header__date {
    font-size: 8.5pt;
    font-weight: 600;
    border-top: 0.5pt solid var(--pt-border-subtle);
    padding-top: 1.2mm;
  }

  .doc-header__fiscal {
    font-size: 7pt;
    color: var(--pt-muted);
    line-height: 1.35;
  }

  .doc-header__fiscal strong {
    color: var(--pt-ink);
    font-weight: 600;
  }

  /* ---------------- CABECERA COMPACTA (Familia D) ---------------- */
  .doc-header--compact {
    grid-template-columns: 1fr auto;
    border: none;
    border-bottom: 1.25pt solid var(--pt-border-strong);
    padding-bottom: 2.5mm;
    margin-bottom: 3.5mm;
    align-items: center;
  }

  .doc-header--compact .doc-header__compact-left {
    display: flex;
    align-items: center;
    gap: 4mm;
  }

  .doc-header--compact .doc-header__logo {
    max-width: 34mm;
    max-height: 10mm;
  }

  .doc-header--compact .doc-header__compact-right {
    text-align: right;
  }

  /* ---------------- BLOQUE CLIENTE / METADATOS ---------------- */
  .meta-box {
    border: 0.75pt solid var(--pt-border-strong);
    padding: 2.5mm 3.5mm;
    margin-bottom: 4mm;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.2mm 5mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .meta-box--dense {
    padding: 2mm 3mm;
    margin-bottom: 3mm;
  }

  .meta-field {
    font-size: 8pt;
    display: flex;
    gap: 1.5mm;
    align-items: baseline;
    min-width: 0;
  }

  .meta-field--full {
    grid-column: 1 / -1;
  }

  .meta-label {
    font-size: 7pt;
    font-weight: 700;
    color: var(--pt-muted);
    text-transform: uppercase;
    white-space: nowrap;
  }

  .meta-value {
    color: var(--pt-ink);
    font-weight: 500;
    overflow-wrap: break-word;
    word-break: break-word;
  }

  .meta-value--strong {
    font-weight: 700;
  }

  /* ---------------- TABLAS ---------------- */
  table.print-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 3.5mm;
  }

  table.print-table thead {
    display: table-header-group;
  }

  table.print-table tfoot {
    display: table-footer-group;
  }

  table.print-table th {
    background: var(--pt-surface-subtle);
    color: var(--pt-ink);
    font-size: 7pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    padding: 2mm 2mm;
    border-top: 1pt solid var(--pt-border-strong);
    border-bottom: 1pt solid var(--pt-border-strong);
    text-align: left;
    vertical-align: middle;
  }

  table.print-table td {
    padding: 1.8mm 2mm;
    border-bottom: 0.5pt solid var(--pt-border-subtle);
    font-size: 8pt;
    vertical-align: top;
    overflow-wrap: break-word;
    word-wrap: break-word;
  }

  table.print-table--dense th {
    padding: 1.4mm 1.6mm;
    font-size: 6.8pt;
  }

  table.print-table--dense td {
    padding: 1.2mm 1.6mm;
    font-size: 7.5pt;
  }

  table.print-table tbody tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  table.print-table tbody tr:nth-child(even) td {
    background: #fafafa;
  }

  table.print-table tfoot td {
    font-weight: 700;
    background: var(--pt-surface-subtle);
    border-top: 0.75pt solid var(--pt-border-strong);
    border-bottom: 0.75pt solid var(--pt-border-strong);
    padding: 1.8mm 2mm;
  }

  .num {
    text-align: right !important;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .center {
    text-align: center !important;
  }

  .mono {
    font-family: var(--pt-mono);
  }

  .bold {
    font-weight: 700;
  }

  .muted {
    color: var(--pt-muted);
  }

  .desc-cell {
    font-size: 7.5pt;
    line-height: 1.25;
  }

  .checkbox-cell {
    display: inline-block;
    width: 3.6mm;
    height: 3.6mm;
    border: 0.75pt solid var(--pt-border-strong);
    vertical-align: middle;
  }

  /* ---------------- PIE FISCAL Y TOTALES ---------------- */
  .doc-footer {
    display: grid;
    grid-template-columns: 1fr 68mm;
    gap: 5mm;
    align-items: start;
    border-top: 1pt solid var(--pt-border-strong);
    padding-top: 3mm;
    margin-top: 4mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .doc-footer--single {
    grid-template-columns: 1fr;
  }

  .afip-block {
    display: flex;
    flex-direction: column;
    gap: 1.5mm;
  }

  .afip-block__top {
    display: flex;
    align-items: center;
    gap: 3.5mm;
  }

  .afip-block__qr {
    width: 26mm;
    height: 26mm;
    object-fit: contain;
    border: 0.5pt solid var(--pt-border-subtle);
    padding: 0.5mm;
  }

  .afip-block__logo {
    width: 34mm;
    height: auto;
    display: block;
    margin-bottom: 1.5mm;
  }

  .afip-block__cae {
    font-size: 7.8pt;
    line-height: 1.45;
  }

  .afip-block__cae strong {
    font-family: var(--pt-mono);
    font-size: 8.2pt;
  }

  .afip-block__legend {
    font-size: 6.5pt;
    color: var(--pt-muted);
    line-height: 1.25;
  }

  .totals-box {
    width: 100%;
    border-collapse: collapse;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .totals-box td {
    padding: 1.2mm 2.5mm;
    font-size: 8.5pt;
    border-bottom: 0.5pt solid var(--pt-border-subtle);
  }

  .totals-box td:first-child {
    color: var(--pt-muted);
    font-weight: 600;
    text-transform: uppercase;
    font-size: 7.5pt;
  }

  .totals-box td:last-child {
    text-align: right;
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    white-space: nowrap;
  }

  .totals-box tr.totals-box__grand td {
    font-size: 10.5pt;
    font-weight: 700;
    color: var(--pt-ink);
    background: var(--pt-surface-subtle);
    border-top: 1.25pt solid var(--pt-border-strong);
    border-bottom: 1.25pt solid var(--pt-border-strong);
    padding: 2mm 2.5mm;
  }

  /* ---------------- RECEPCIÓN Y FIRMAS ---------------- */
  .signature-footer {
    display: grid;
    grid-template-columns: 1fr 56mm;
    gap: 5mm;
    align-items: end;
    border-top: 1pt solid var(--pt-border-strong);
    padding-top: 3mm;
    margin-top: 4mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .signature-line {
    display: inline-block;
    min-width: 55mm;
    border-bottom: 0.75pt solid var(--pt-border-strong);
    height: 4mm;
    margin-left: 1.5mm;
  }

  .signature-line--short {
    min-width: 22mm;
  }

  .signature-text {
    font-size: 8pt;
    line-height: 1.9;
  }

  /* ---------------- REPORTES Y SECCIONES ---------------- */
  .kpi-strip {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(38mm, 1fr));
    gap: 3mm;
    margin-bottom: 4mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .kpi-card {
    border: 0.75pt solid var(--pt-border-subtle);
    background: var(--pt-surface-subtle);
    padding: 2mm 3mm;
  }

  .kpi-card__label {
    font-size: 6.8pt;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--pt-muted);
  }

  .kpi-card__value {
    font-size: 11pt;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    margin-top: 0.5mm;
  }

  .report-section {
    margin-bottom: 5mm;
  }

  .section-header {
    font-size: 9pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.02em;
    border-bottom: 1pt solid var(--pt-border-strong);
    padding-bottom: 1mm;
    margin: 3mm 0 1.5mm 0;
    break-after: avoid;
    page-break-after: avoid;
  }

  .empty-state {
    text-align: center;
    padding: 6mm;
    font-size: 8pt;
    color: var(--pt-muted);
    font-style: italic;
  }

  .doc-note {
    font-size: 7pt;
    color: var(--pt-muted);
    margin-top: 2mm;
  }
`;
