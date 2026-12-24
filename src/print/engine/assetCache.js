import logoDifraniPrint from '../../assets/logo/logoDifraniPrint.png';
import logoAfip from '../../assets/afip/logo-vector-afip.jpg';

const dataUrlCache = new Map();

/**
 * Convierte una URL/asset en DataURL Base64 y la cachea en memoria.
 * Evita re-descargar y re-codificar logos en cada impresión.
 */
export async function getCachedDataUrl(assetUrl) {
  if (!assetUrl) return '';
  if (dataUrlCache.has(assetUrl)) {
    return dataUrlCache.get(assetUrl);
  }
  if (String(assetUrl).startsWith('data:')) {
    dataUrlCache.set(assetUrl, assetUrl);
    return assetUrl;
  }

  const promise = (async () => {
    try {
      const response = await fetch(assetUrl);
      const blob = await response.blob();
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (err) {
      dataUrlCache.delete(assetUrl);
      console.warn('[PrintEngine] No se pudo cargar asset:', assetUrl, err);
      return '';
    }
  })();

  dataUrlCache.set(assetUrl, promise);
  return promise;
}

export async function getPrintAssets() {
  const [logoCompany, logoAfipUrl] = await Promise.all([
    getCachedDataUrl(logoDifraniPrint),
    getCachedDataUrl(logoAfip),
  ]);
  return {
    logoCompany,
    logoAfip: logoAfipUrl,
  };
}
