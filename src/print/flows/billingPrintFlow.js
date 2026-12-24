import QRCode from 'qrcode';
import { getPrintAssets } from '../engine/assetCache';
import { printDocuments } from '../engine/printService';
import { renderInvoiceDocument } from '../templates/invoiceTemplate';
import { renderDeliveryNoteDocument } from '../templates/deliveryNoteTemplate';
import { renderBudgetDocument } from '../templates/budgetTemplate';
import { renderCreditNoteAfipDocument } from '../templates/creditNoteAfipTemplate';
import { renderCreditNoteInternalDocument } from '../templates/creditNoteInternalTemplate';
import {
  getBillDataRequest,
  getNCNumsByOrderRequest,
  printBillRequest,
  printNCByNumRequest,
  printNCPresByNumRequest,
  printPresRequest,
  rePrintPresRequest,
} from '../../request/orderRequest';
import { getBillByIdRequest } from '../../request/billRequest';

/**
 * Imprime el lote completo de una nueva factura/presupuesto (Factura + Remito + Presupuesto + NC de descuentos)
 * dentro de un ÚNICO iframe y trabajo de impresión (sin popup blockers).
 */
export async function printNewBillBatch(order, totalFacturado, totalNoFacturado) {
  const { logoCompany, logoAfip } = await getPrintAssets();
  const sections = [];
  let numRemito;

  if (totalFacturado > 0) {
    const billResp = await printBillRequest(order.id);
    const resultGet = billResp.billData.ResultGet;
    const qrDataUrl = await QRCode.toDataURL(billResp.url);
    numRemito = resultGet.CbteDesde;

    const factItems = (order.purchaseOrderItems || []).filter((poi) => poi.fact);

    sections.push(
      renderInvoiceDocument({
        billData: resultGet,
        order,
        items: factItems,
        qrDataUrl,
        logoCompany,
        logoAfip,
      })
    );

    sections.push(
      renderDeliveryNoteDocument({
        order,
        numRemito,
        items: factItems,
        date: resultGet.CbteFch,
        logoCompany,
        referenceLabel: `Remito asociado a comprobante N.° ${numRemito}`,
      })
    );
  }

  if (totalNoFacturado > 0) {
    numRemito = totalFacturado > 0 ? numRemito : order.id;
    const presData = await printPresRequest(order.id);
    const presItems = (order.purchaseOrderItems || []).filter((poi) => !poi.fact);

    sections.push(
      renderBudgetDocument({
        movementData: presData,
        order,
        items: presItems,
        logoCompany,
      })
    );

    sections.push(
      renderDeliveryNoteDocument({
        order,
        numRemito,
        items: order.purchaseOrderItems || [],
        date: presData?.fecha || new Date(),
        logoCompany,
      })
    );
  }

  // NC generadas automáticamente por descuentos en el mismo lote de impresión
  try {
    const ncNums = await getNCNumsByOrderRequest(order.id);
    if (Array.isArray(ncNums) && ncNums.length > 0) {
      for (const nc of ncNums) {
        const billTypeNC = nc.billType ?? nc.BILLTYPE ?? nc.BillType;
        const numComp = nc.numComprobante ?? nc.NUMCOMPROBANTE ?? nc.NumComprobante;
        const currentAcountId =
          nc.currentAcountId ?? nc.CURRENTACOUNTID ?? nc.CurrentAcountId;

        if (billTypeNC === 1 || billTypeNC === 8 || billTypeNC === 3 || billTypeNC === 13 || billTypeNC === 21) {
          const ncResp = await printNCByNumRequest(numComp, currentAcountId);
          const qrDataUrl = await QRCode.toDataURL(ncResp.url);
          sections.push(
            renderCreditNoteAfipDocument({
              billData: ncResp.billData.ResultGet,
              client: order.client,
              items: [],
              concept: 'Descuentos varios',
              qrDataUrl,
              logoCompany,
              logoAfip,
            })
          );
        } else if (billTypeNC === 2) {
          const presData = await printNCPresByNumRequest(numComp);
          sections.push(
            renderCreditNoteInternalDocument({
              movementData: presData,
              client: presData.currentAcount?.client || order.client,
              items: [],
              description: 'Descuentos varios',
              logoCompany,
            })
          );
        }
      }
    }
  } catch (err) {
    console.warn('[PrintEngine] No se pudieron obtener NC asociadas:', err);
  }

  await printDocuments(sections, {
    title: `Comprobante_${order?.numero || order?.id || 'Venta'}`,
  });
}

/**
 * Reimpresión unificada de Factura (A/B/C/E) o Presupuesto desde tablas de Cuenta Corriente / Roles.
 */
export async function reprintBill(bill, options = {}) {
  const { logoCompany, logoAfip } = await getPrintAssets();
  const { billType, numComprobante, id } = bill || {};
  const ptoVta = options.ptoVta ?? bill?.ptoVta;
  const includeDeliveryNote = options.includeDeliveryNote !== false;
  const sections = [];

  if (billType == 1 || billType == 6 || billType == 11 || billType == 19) {
    const billResp = await getBillDataRequest(numComprobante, billType, ptoVta);
    const resultGet = billResp.billData.ResultGet;
    const numRemito = resultGet.CbteDesde;
    const billInfo = await getBillByIdRequest(id);
    const purchaseOrder = billInfo.purchaseOrder;
    const factItems = billInfo.fItems?.length
      ? billInfo.fItems
      : purchaseOrder?.purchaseOrderItems || [];
    const qrDataUrl = await QRCode.toDataURL(billResp.url);

    sections.push(
      renderInvoiceDocument({
        billData: resultGet,
        order: purchaseOrder,
        items: factItems,
        qrDataUrl,
        logoCompany,
        logoAfip,
      })
    );

    if (includeDeliveryNote) {
      sections.push(
        renderDeliveryNoteDocument({
          order: purchaseOrder,
          numRemito,
          items: factItems,
          date: resultGet.CbteFch,
          logoCompany,
          referenceLabel: `Remito asociado a comprobante N.° ${numRemito}`,
        })
      );
    }
  } else if (billType == 0) {
    const presData = await rePrintPresRequest(id);
    const purchaseOrder = presData.purchaseOrder;
    const numRemito = purchaseOrder?.pickingOrder?.numRemito || purchaseOrder?.id;
    const factPresItems = (purchaseOrder?.purchaseOrderItems || []).filter(
      (poi) => !poi.fact
    );

    sections.push(
      renderBudgetDocument({
        movementData: presData,
        order: purchaseOrder,
        items: factPresItems,
        logoCompany,
      })
    );

    if (includeDeliveryNote) {
      sections.push(
        renderDeliveryNoteDocument({
          order: purchaseOrder,
          numRemito,
          items: purchaseOrder?.purchaseOrderItems || [],
          date: presData?.fecha || new Date(),
          logoCompany,
        })
      );
    }
  }

  await printDocuments(sections, {
    title: `Reimpresion_${numComprobante || id || 'Comprobante'}`,
  });
}

/**
 * Impresión rápida de la factura de una orden (reemplaza las llamadas rotas en
 * SellOrderTable, BuyOrderTable y LongTableContainer).
 */
export async function printOrderBillById(orderId, order) {
  const { logoCompany, logoAfip } = await getPrintAssets();
  const billResp = await printBillRequest(orderId);
  const resultGet = billResp.billData.ResultGet;
  const qrDataUrl = await QRCode.toDataURL(billResp.url);
  const factItems = (order?.purchaseOrderItems || []).filter((poi) => poi.fact !== false);

  const html = renderInvoiceDocument({
    billData: resultGet,
    order: order || {},
    items: factItems,
    qrDataUrl,
    logoCompany,
    logoAfip,
  });

  await printDocuments(html, {
    title: `Factura_${resultGet.CbteDesde || orderId}`,
  });
}
