/**
 * Sistema de diseño CSS editorial/industrial para documentos imprimibles (CSS Paged Media).
 * Identidad Difrani Autopartes (azul marino automotriz + acento rojo señal + láser B&N safe).
 * Optimizado para máximo aprovechamiento del pliego A4 (196mm × 283mm útiles).
 */
export const PRINT_STYLES = `
  @page {
    size: A4 portrait;
    margin: 6.5mm 7mm 7.5mm 7mm;
  }

  @page compact {
    size: A5 landscape;
    margin: 6mm 7mm;
  }

  :root {
    --pt-brand: #1b365d;
    --pt-brand-dark: #102340;
    --pt-accent: #c81e2b;
    --pt-ink: #0f172a;
    --pt-muted: #475569;
    --pt-border-strong: #1e293b;
    --pt-border-subtle: #cbd5e1;
    --pt-border-hairline: #e2e8f0;
    --pt-surface-subtle: #f8fafc;
    --pt-surface-muted: #f1f5f9;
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
    font-size: 8pt;
    color: var(--pt-ink);
    line-height: 1.24;
    background: #ffffff;
    font-variant-numeric: tabular-nums;
  }

  /* Separación entre comprobantes dentro de un mismo lote */
  .print-document {
    width: 100%;
    margin: 0;
    padding: 0;
  }

  /* Hoja completa A4: ancla el pie al borde inferior en comprobantes de 1 pág. */
  .print-document--sheet {
    min-height: 281mm;
    display: flex;
    flex-direction: column;
  }

  .doc-body {
    flex: 1 0 auto;
    width: 100%;
  }

  .print-document + .print-document {
    break-before: page;
    page-break-before: always;
  }

  .print-document--compact {
    page: compact;
  }

  /* Media hoja A4 (Original + Duplicado llenan el pliego completo) */
  .print-document--dual {
    min-height: 281mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .print-document--half-sheet {
    min-height: 132mm;
    display: flex;
    flex-direction: column;
    page-break-inside: avoid;
    break-inside: avoid;
  }

  .cut-line {
    border: none;
    border-top: 0.75pt dashed var(--pt-muted);
    margin: 4mm 0;
    position: relative;
    text-align: center;
  }

  .cut-line::after {
    content: 'CORTAR AQUI — DUPLICADO';
    display: inline-block;
    position: relative;
    top: -5.5pt;
    background: #ffffff;
    padding: 0 5pt;
    font-size: 6pt;
    font-weight: 700;
    color: var(--pt-muted);
    letter-spacing: 0.08em;
  }

  /* ---------------- CABECERA (Familias A, B y C) ---------------- */
  .doc-header {
    display: grid;
    grid-template-columns: 1fr 16.5mm 1fr;
    align-items: stretch;
    border: 0.9pt solid var(--pt-border-strong);
    border-top: 1.5pt solid var(--pt-accent);
    margin-bottom: 2.5mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .doc-header--attached {
    margin-bottom: 0;
  }

  .doc-header__emitter {
    padding: 2.2mm 3mm;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 1.2mm;
  }

  .doc-header__logo {
    max-width: 40mm;
    max-height: 11mm;
    width: auto;
    height: auto;
    object-fit: contain;
    display: block;
  }

  .doc-header__emitter-info {
    font-size: 6.7pt;
    color: var(--pt-muted);
    line-height: 1.28;
  }

  .doc-header__emitter-name {
    font-size: 7.8pt;
    font-weight: 700;
    color: var(--pt-brand-dark);
    display: block;
    letter-spacing: 0.02em;
  }

  .doc-header__letter-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-left: 0.9pt solid var(--pt-border-strong);
    border-right: 0.9pt solid var(--pt-border-strong);
    padding: 1.8mm 1mm;
    background: var(--pt-brand);
    color: #ffffff;
  }

  .doc-header__letter-box {
    font-size: 24pt;
    font-weight: 700;
    line-height: 1;
    color: #ffffff;
    text-align: center;
  }

  .doc-header__letter-box--sm {
    font-size: 15pt;
    letter-spacing: -0.02em;
  }

  .doc-header__code {
    font-size: 5.5pt;
    font-weight: 600;
    color: rgba(255, 255, 255, 0.88);
    text-align: center;
    text-transform: uppercase;
    margin-top: 1.2mm;
    line-height: 1.15;
    white-space: pre-line;
  }

  .doc-header__meta {
    padding: 2.2mm 3mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 1mm;
  }

  .doc-header__title-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 2mm;
  }

  .doc-header__title {
    font-size: 10.8pt;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--pt-brand-dark);
    margin: 0;
    line-height: 1.05;
  }

  .doc-header__copy-badge {
    font-size: 5.8pt;
    font-weight: 700;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    background: var(--pt-brand);
    color: #ffffff;
    padding: 0.6mm 2mm;
    white-space: nowrap;
  }

  .doc-header__meta-bar {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 3mm;
    border-top: 0.5pt solid var(--pt-border-subtle);
    border-bottom: 0.5pt solid var(--pt-border-subtle);
    padding: 0.9mm 0;
  }

  .doc-header__number {
    font-size: 10pt;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.015em;
    color: var(--pt-ink);
  }

  .doc-header__date {
    font-size: 7.8pt;
    font-weight: 600;
    color: var(--pt-ink);
    white-space: nowrap;
  }

  .doc-header__fiscal {
    font-size: 6.5pt;
    color: var(--pt-muted);
    line-height: 1.28;
  }

  .doc-header__fiscal strong {
    color: var(--pt-ink);
    font-weight: 600;
  }

  /* ---------------- CABECERA COMPACTA (Familia D) ---------------- */
  .doc-header--compact {
    grid-template-columns: 1fr auto;
    border: none;
    border-top: 2pt solid var(--pt-brand);
    border-bottom: 0.9pt solid var(--pt-border-strong);
    padding: 2mm 0 1.8mm 0;
    margin-bottom: 2.5mm;
    align-items: center;
    background: transparent;
  }

  .doc-header--compact .doc-header__compact-left {
    display: flex;
    align-items: center;
    gap: 3.5mm;
  }

  .doc-header--compact .doc-header__logo {
    max-width: 30mm;
    max-height: 8.5mm;
  }

  .doc-header--compact .doc-header__compact-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.6mm;
    text-align: right;
  }

  /* ---------------- BLOQUE CLIENTE / METADATOS ---------------- */
  .meta-box {
    border: 0.9pt solid var(--pt-border-strong);
    background: var(--pt-surface-subtle);
    padding: 2mm 3mm;
    margin-bottom: 2.5mm;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.9mm 4mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .meta-box--attached {
    border-top: none;
    margin-bottom: 2.5mm;
  }

  .meta-box--cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .meta-box--dense {
    padding: 1.6mm 2.5mm;
    margin-bottom: 2mm;
    gap: 0.7mm 3.5mm;
  }

  .meta-field {
    font-size: 7.4pt;
    display: flex;
    gap: 1.2mm;
    align-items: baseline;
    min-width: 0;
    line-height: 1.22;
  }

  .meta-field--full {
    grid-column: 1 / -1;
  }

  .meta-field--span-2 {
    grid-column: span 2;
  }

  .meta-label {
    font-size: 6.4pt;
    font-weight: 700;
    color: var(--pt-muted);
    text-transform: uppercase;
    letter-spacing: 0.02em;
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
    color: var(--pt-brand-dark);
  }

  /* ---------------- TABLAS ---------------- */
  table.print-table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 2mm;
    border-bottom: 0.9pt solid var(--pt-border-strong);
  }

  table.print-table thead {
    display: table-header-group;
  }

  table.print-table tfoot {
    display: table-footer-group;
  }

  table.print-table th {
    background: var(--pt-brand);
    color: #ffffff;
    font-size: 6.5pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.035em;
    padding: 1.6mm 1.8mm;
    border-bottom: 0.9pt solid var(--pt-brand-dark);
    text-align: left;
    vertical-align: middle;
  }

  table.print-table td {
    padding: 1.35mm 1.8mm;
    border-bottom: 0.45pt solid var(--pt-border-subtle);
    font-size: 7.7pt;
    line-height: 1.2;
    vertical-align: middle;
    overflow-wrap: break-word;
    word-wrap: break-word;
  }

  table.print-table td.num {
    border-left: 0.35pt solid var(--pt-border-hairline);
  }

  table.print-table--dense th {
    padding: 1.25mm 1.5mm;
    font-size: 6.3pt;
  }

  table.print-table--dense td {
    padding: 1.05mm 1.5mm;
    font-size: 7.3pt;
    line-height: 1.18;
  }

  table.print-table tbody tr {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  table.print-table tbody tr:nth-child(even) td {
    background: var(--pt-surface-subtle);
  }

  table.print-table tbody tr:last-child td {
    border-bottom: none;
  }

  table.print-table tfoot td {
    font-weight: 700;
    background: var(--pt-surface-muted);
    border-top: 0.75pt solid var(--pt-border-strong);
    padding: 1.4mm 1.8mm;
    font-size: 7.5pt;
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
    font-size: 7.2pt;
  }

  .bold {
    font-weight: 700;
  }

  .muted {
    color: var(--pt-muted);
  }

  .desc-cell {
    font-size: 7.3pt;
    line-height: 1.18;
  }

  .checkbox-cell {
    display: inline-block;
    width: 3.4mm;
    height: 3.4mm;
    border: 0.8pt solid var(--pt-border-strong);
    background: #ffffff;
    vertical-align: middle;
  }

  .location-tag {
    display: inline-block;
    border: 0.6pt solid var(--pt-brand);
    background: var(--pt-surface-muted);
    color: var(--pt-brand-dark);
    font-family: var(--pt-mono);
    font-size: 7pt;
    font-weight: 700;
    padding: 0.35mm 1.4mm;
    letter-spacing: 0.02em;
    white-space: nowrap;
  }

  /* ---------------- PIE FISCAL Y TOTALES ---------------- */
  .doc-footer {
    display: grid;
    grid-template-columns: 1fr 66mm;
    gap: 4mm;
    align-items: end;
    border-top: 1pt solid var(--pt-border-strong);
    padding-top: 2.5mm;
    margin-top: 2.5mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .doc-footer--single {
    grid-template-columns: 1fr;
  }

  .afip-block {
    display: flex;
    flex-direction: column;
    gap: 1mm;
  }

  .afip-block__top {
    display: flex;
    align-items: center;
    gap: 3mm;
  }

  .afip-block__qr {
    width: 23mm;
    height: 23mm;
    object-fit: contain;
    border: 0.5pt solid var(--pt-border-subtle);
    padding: 0.4mm;
    background: #ffffff;
  }

  .afip-block__logo {
    width: 30mm;
    height: auto;
    display: block;
    margin-bottom: 1mm;
  }

  .afip-block__cae {
    font-size: 7.4pt;
    line-height: 1.38;
  }

  .afip-block__cae strong {
    font-family: var(--pt-mono);
    font-size: 7.8pt;
    color: var(--pt-brand-dark);
  }

  .afip-block__legend {
    font-size: 6pt;
    color: var(--pt-muted);
    line-height: 1.22;
  }

  .totals-box {
    width: 100%;
    border-collapse: collapse;
    border: 0.75pt solid var(--pt-border-strong);
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .totals-box td {
    padding: 1.1mm 2.2mm;
    font-size: 7.9pt;
    border-bottom: 0.45pt solid var(--pt-border-subtle);
  }

  .totals-box td:first-child {
    color: var(--pt-muted);
    font-weight: 700;
    text-transform: uppercase;
    font-size: 6.7pt;
    letter-spacing: 0.02em;
  }

  .totals-box td:last-child {
    text-align: right;
    font-variant-numeric: tabular-nums;
    font-weight: 600;
    white-space: nowrap;
  }

  .totals-box tr.totals-box__grand td {
    font-size: 9.8pt;
    font-weight: 700;
    color: #ffffff;
    background: var(--pt-brand);
    border-top: 0.9pt solid var(--pt-brand-dark);
    border-bottom: none;
    padding: 1.7mm 2.2mm;
  }

  .totals-box tr.totals-box__grand td:first-child {
    color: rgba(255, 255, 255, 0.92);
    font-size: 7.3pt;
  }

  /* ---------------- RECEPCIÓN Y FIRMAS ---------------- */
  .signature-footer {
    display: grid;
    grid-template-columns: 1fr 58mm;
    gap: 4mm;
    align-items: end;
    border-top: 1pt solid var(--pt-border-strong);
    padding-top: 2.5mm;
    margin-top: 2.5mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .signature-line {
    display: inline-block;
    min-width: 44mm;
    border-bottom: 0.7pt solid var(--pt-border-strong);
    height: 3.6mm;
    margin-left: 1.2mm;
  }

  .signature-line--short {
    min-width: 18mm;
  }

  .signature-text {
    font-size: 7.6pt;
    line-height: 1.85;
  }

  /* ---------------- BARRA HORIZONTAL DE MÉTRICAS (Reportes) ---------------- */
  .metrics-bar {
    display: flex;
    align-items: stretch;
    border: 0.75pt solid var(--pt-border-strong);
    border-left: 2pt solid var(--pt-brand);
    background: var(--pt-surface-subtle);
    margin-bottom: 3mm;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .metrics-bar__item {
    flex: 1 1 0;
    padding: 1.6mm 3mm;
    border-right: 0.5pt solid var(--pt-border-subtle);
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 3mm;
  }

  .metrics-bar__item:last-child {
    border-right: none;
  }

  .metrics-bar__label {
    font-size: 6.5pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: var(--pt-muted);
  }

  .metrics-bar__value {
    font-size: 10pt;
    font-weight: 700;
    color: var(--pt-brand-dark);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .report-section {
    margin-bottom: 3.5mm;
  }

  .section-header {
    font-size: 8.2pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.025em;
    color: var(--pt-brand-dark);
    border-bottom: 1pt solid var(--pt-brand);
    padding-bottom: 0.8mm;
    margin: 2.5mm 0 1mm 0;
    break-after: avoid;
    page-break-after: avoid;
  }

  .empty-state {
    text-align: center;
    padding: 4mm;
    font-size: 7.5pt;
    color: var(--pt-muted);
    font-style: italic;
  }

  .doc-note {
    font-size: 6.7pt;
    color: var(--pt-muted);
    line-height: 1.3;
  }
`;
