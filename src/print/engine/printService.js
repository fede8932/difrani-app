import { PRINT_STYLES } from '../styles/printStyles';

/**
 * Espera de forma segura a que todas las imágenes del documento carguen o fallen,
 * con un timeout de respaldo para evitar promesas colgadas.
 */
function waitForImages(doc, timeoutMs = 4000) {
  const images = Array.from(doc.images || []);
  if (images.length === 0) return Promise.resolve();

  return new Promise((resolve) => {
    let settled = false;
    let remaining = images.length;

    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };

    const timer = setTimeout(done, timeoutMs);

    const markOne = () => {
      remaining -= 1;
      if (remaining <= 0) {
        clearTimeout(timer);
        done();
      }
    };

    images.forEach((img) => {
      if (img.complete) {
        markOne();
      } else {
        img.addEventListener('load', markOne, { once: true });
        img.addEventListener('error', markOne, { once: true });
      }
    });
  });
}

/**
 * Motor de impresión unificado basado en iframe oculto.
 * - Elimina bloqueos por popup blockers (incluso tras awaits asíncronos).
 * - Genera un único documento HTML válido con estilos aislados.
 * - Permite lotes multi-documento con saltos de página declarativos.
 *
 * @param {string|string[]} sectionsHtml - Fragmento HTML (<section class="print-document">...) o array de ellos.
 * @param {object} [options]
 * @param {string} [options.title] - Título del trabajo de impresión (sugerido al guardar como PDF).
 * @param {string} [options.extraCss] - CSS adicional específico del documento (opcional).
 */
export async function printDocuments(sectionsHtml, options = {}) {
  const sections = (Array.isArray(sectionsHtml) ? sectionsHtml : [sectionsHtml])
    .filter(Boolean)
    .join('\n');

  if (!sections.trim()) {
    console.warn('[PrintEngine] No hay contenido para imprimir.');
    return;
  }

  const title = options.title || 'Documento';
  const extraCss = options.extraCss || '';

  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
  const fullHtml = `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <style>${PRINT_STYLES}\n${extraCss}</style>
  </head>
  <body>
    ${sections}
  </body>
</html>`;

  iframeDoc.open();
  iframeDoc.write(fullHtml);
  iframeDoc.close();

  try {
    if (iframeDoc.fonts && iframeDoc.fonts.ready) {
      await Promise.race([
        iframeDoc.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
    }
    await waitForImages(iframeDoc);
  } catch (err) {
    console.warn('[PrintEngine] Error esperando recursos:', err);
  }

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  };

  const win = iframe.contentWindow;
  if (!win) {
    cleanup();
    return;
  }

  win.addEventListener('afterprint', cleanup, { once: true });
  // Respaldo por si el navegador no dispara afterprint (algunos Safari/WebViews)
  setTimeout(cleanup, 60000);

  win.focus();
  win.print();
}
