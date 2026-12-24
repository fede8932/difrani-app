import React, { useState, useEffect } from "react";
import NewBill from "../components/newBill/NewBill";
import { useDispatch, useSelector } from "react-redux";
import {
  cuitTransformToNumber,
  redondearADosDecimales,
} from "../utils";
import {
  confirmSellOrderRequest,
  confirmSellOrderFullRequest,
  searchSellOrderRequest,
} from "../redux/searchOrders";
import { useNavigate } from "react-router";
import { factItemToggleRequest, marcAllOficial } from "../redux/addOrderItems";
import Swal from "sweetalert2";
import { getPtoVentaOptions } from "../request/orderRequest";
import { printNewBillBatch } from "../print";

function NewBillContainer(props) {
  const { closeModal /*, listOrder*/ } = props;
  const client = useSelector((state) => state.client.data);
  const order = useSelector((state) => state.newBuyOrder.data);
  const searchOrderLoading = useSelector((state) => state.searchOrders.loading);
  const filterSellOrder = useSelector((state) => state.filterSellOrder);

  const [f50p50, setF50p50] = useState(false)
  const [ptoVentaOptions, setPtoVentaOptions] = useState([])
  const [selectedConfigKey, setSelectedConfigKey] = useState("FacturasCentralConfig")

  useEffect(() => {
    getPtoVentaOptions().then(setPtoVentaOptions).catch(() => {})
  }, [])

  const listOrder = useSelector((state) => state.listOrderItems).data;

  // console.log(order);

  const totalFacturado = listOrder.reduce((accumulator, object) => {
    if (object.fact) {
      return accumulator + object.sellPrice * object.amount * 1.21;
    } else {
      return accumulator;
    }
  }, 0);
  const totalNoFacturado = listOrder.reduce((accumulator, object) => {
    // console.log(object);
    if (!object.fact) {
      return accumulator + object.sellPrice * object.amount;
    } else {
      return accumulator;
    }
  }, 0);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const addItemToBill = (itemId) => {
    dispatch(factItemToggleRequest(itemId));
  };
  const printBill = async (order, totalFacturado, totalNoFacturado) => {
    await printNewBillBatch(order, totalFacturado, totalNoFacturado);
  };
  const newBill = () => {
    const isExport = selectedConfigKey === "FacturasCentralConfigExport";
    const facturaType = isExport ? "E" : "A";
    let sendData = {
      concepto: "Productos",
      type: "Factura",
      tipo_de_factura: facturaType,
      tipo_de_documento: "CUIT",
      numero_de_documento: cuitTransformToNumber(client.cuit),
      purchaseOrderId: order.id,
      f50p50: f50p50,
      configKey: selectedConfigKey
    };
    dispatch(confirmSellOrderFullRequest(sendData)).then((res) => {
      closeModal();
      if (res.error) {
        Swal.fire({
          icon: "warning",
          title: "No emitimos la factura",
          text: "Generamos los registros de pendientes y eliminamos la orden de monto cero.",
        });
        navigate("/search/sell");
      } else {
        printBill(res.payload, totalFacturado, totalNoFacturado);
        dispatch(searchSellOrderRequest(filterSellOrder)).then((res) => {
          navigate("/search/sell");
        });
      }
    });
  };

  const facturarTotal = () => {
    console.log(order.id)
    dispatch(marcAllOficial(order.id))
  }

  return (
    <NewBill
      f50p50={f50p50}
      setF50p50={setF50p50}
      client={client}
      order={order}
      onSubmit={newBill}
      addItemToBill={addItemToBill}
      listOrder={listOrder}
      totalFac={totalFacturado}
      totalNoFac={totalNoFacturado}
      loading={searchOrderLoading}
      facturarTotal={facturarTotal}
      ptoVentaOptions={ptoVentaOptions}
      selectedConfigKey={selectedConfigKey}
      setSelectedConfigKey={setSelectedConfigKey}
    />
  );
}

export default NewBillContainer;
