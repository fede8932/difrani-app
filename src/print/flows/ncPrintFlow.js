import QRCode from 'qrcode';
import { getPrintAssets } from '../engine/assetCache';
import { printDocuments } from '../engine/printService';
import { renderCreditNoteAfipDocument } from '../templates/creditNoteAfipTemplate';
import { renderCreditNoteInternalDocument } from '../templates/creditNoteInternalTemplate';
import {
  printNCByNumRequest,
  printNCPresByNumRequest,
} from '../../request/orderRequest';
import { getBillByIdRequest } from '../../request/billRequest';

/**
 * Imprime una nueva Nota de Crédito (Oficial y/o Presupuesto) en un único trabajo.
 */
export async function printNewCreditNoteBatch({
  res,
  currentAcountId,
  totalNCO = 0,
  totalNCP = 0,
  items = [],
  concept = '',
  motive = '',
}) {
  const { logoCompany, logoAfip } = await getPrintAssets();
  const { numComp, client } = res || {};
  const sections = [];

  if (totalNCO > 0) {
    const ncResp = await printNCByNumRequest(numComp, currentAcountId);
    const qrDataUrl = await QRCode.toDataURL(ncResp.url);
    const markedItems = (items || []).filter((i) => i.marc);

    sections.push(
      renderCreditNoteAfipDocument({
        billData: ncResp.billData.ResultGet,
        client,
        items: markedItems,
        concept: motive === 'n' ? concept : '',
        qrDataUrl,
        logoCompany,
        logoAfip,
      })
    );
  }

  if (totalNCP > 0) {
    const presData = await printNCPresByNumRequest(numComp);
    const isDiscountConcept = motive === 'n';
    const markedItems = isDiscountConcept ? [] : (items || []).filter((i) => i.marc);

    sections.push(
      renderCreditNoteInternalDocument({
        movementData: presData,
        client,
        items: markedItems,
        description: isDiscountConcept ? concept : '',
        logoCompany,
      })
    );
  }

  await printDocuments(sections, {
    title: `NotaCredito_${numComp || ''}`,
  });
}

/**
 * Reimpresión unificada de Nota de Crédito (Oficial o NCP).
 */
export async function reprintCreditNote(nc, options = {}) {
  const { logoCompany, logoAfip } = await getPrintAssets();
  const { currentAcountId, numComprobante, billType, id, concept } = nc || {};
  const ptoVta = options.ptoVta ?? nc?.ptoVta;
  const sections = [];

  if (billType == 1 || billType == 8 || billType == 3 || billType == 13 || billType == 21) {
    const ncResp = await printNCByNumRequest(numComprobante, currentAcountId, ptoVta);
    const ncDetail = await getBillByIdRequest(id);
    const items = ncDetail?.ncOrderItems || [];
    const client = ncDetail?.currentAcount?.client || {};
    const qrDataUrl = await QRCode.toDataURL(ncResp.url);

    sections.push(
      renderCreditNoteAfipDocument({
        billData: ncResp.billData.ResultGet,
        client,
        items,
        concept: concept || '',
        qrDataUrl,
        logoCompany,
        logoAfip,
      })
    );
  } else if (billType == 2) {
    const presData = await printNCPresByNumRequest(numComprobante);
    const client = presData?.currentAcount?.client || {};
    const items = presData?.ncOrderItems || [];

    sections.push(
      renderCreditNoteInternalDocument({
        movementData: presData,
        client,
        items,
        description: presData?.concept || '',
        logoCompany,
      })
    );
  }

  await printDocuments(sections, {
    title: `Reimpresion_NC_${numComprobante || id || ''}`,
  });
}
