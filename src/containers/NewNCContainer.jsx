import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import {
  cuitTransformToNumber,
  filterOrdersId,
  redondearADosDecimales,
} from '../utils';
import Swal from 'sweetalert2';
import { NewNCSellOrderRequest } from '../redux/searchOrders';
import { printNewCreditNoteBatch } from '../print';
import NewNotaCredito from '../components/newNotaCredito/NewNotaCredito';
import { productClientRequest } from '../redux/productsByClient';
import { getBillItems, marcBillItem, resetBillItems } from '../redux/billItems';

function NewNCContainer(props) {
  const [selectState, setSelectState] = useState('');
  const [factAsoc, setFactAsoc] = useState('');
  const [selectMotivState, setSelectMotivState] = useState('');
  const [selectTypeState, setSelectTypeState] = useState('nc');
  const itemList = useSelector((state) => state.productsByClient);
  const { currentAcountId, acountState, ...rest } = props;

  // console.log(itemList);

  const searchBillItems = (e) => {
    setFactAsoc(e.target.value);
    dispatch(
      getBillItems({
        currentAcountId: currentAcountId,
        factNumber: e.target.value,
        oficial: selectTypeState == 'nc' ? 'True' : 'False',
      })
    );
  };

  const billData = useSelector((state) => state.billItems).data;
  const filterMovements = useSelector((state) => state.filterMovementsOrder);

  const listMov = acountState.data.movements.list.filter((mov) => mov.marc);
  const dispatch = useDispatch();
  const methods = useForm();
  const [checked, setChecked] = useState(false);
  const marcToggle = (id) => {
    dispatch(marcBillItem(id));
  };
  const saveMoviment = (data) => {
    // console.log(data);
    // return;
    const { motive, type, numFact, concept, montoNota } = data;
    let facAsos = numFact ?? factAsoc;
    const monto = billData?.fItems.reduce((acum, item) => {
      if (item.marc) {
        return acum + item.sellPrice * item.amount;
      }
      return acum;
    }, 0);
    const endAmount = motive == 'n' ? montoNota : monto;
    // console.log(motive, type, monto);
    //selectMotivState es "g" o "d" si es g no toca el stock si es d modifica el stock
    const montoOfNC = type == 'nc' ? endAmount : 0;
    const montoPrNC = type == 'ncp' ? endAmount : 0;
    // console.log(montoOfNC,montoPrNC)
    newNotaCredito(
      montoOfNC,
      montoPrNC,
      motive,
      facAsos,
      billData?.fItems,
      concept?.toUpperCase()
    );
    return;
  };

  const printNC = async (res, totalNCO, totalNCP, items, concept) => {
    await printNewCreditNoteBatch({
      res,
      currentAcountId,
      totalNCO,
      totalNCP,
      items,
      concept,
      motive: selectMotivState,
    });
  };

  const newNotaCredito = (
    montoOfNC,
    montoPrNC,
    motive,
    numFact,
    items,
    concept
  ) => {
    if (typeof montoOfNC === 'string') {
      montoOfNC = Number(montoOfNC.replace(/,/g, '.'));
    }
    if (typeof montoPrNC === 'string') {
      montoPrNC = Number(montoPrNC.replace(/,/g, '.'));
    }
    // console.log(montoOfNC, montoPrNC, motive);
    const facturaType =
      acountState.data.currentAcount.client.iva == 'Monotributista'
        ? 'NCB'
        : 'NCA';
    let sendData = {
      concept: concept,
      currentAcountId: currentAcountId,
      concepto: 'Productos',
      type: 'NotaCredito',
      tipo_de_factura: facturaType,
      tipo_de_documento: 'CUIT',
      numero_de_documento: cuitTransformToNumber(
        acountState.data.currentAcount.client.cuit
      ),
      importe_gravado: redondearADosDecimales(montoOfNC),
      importe_excento: 0,
      // purchaseOrderId: itemList.data[0].purchaseOrderId,
      salePoint: 1,
      iva: 21,
      importe_no_facturado: montoPrNC,
      motivo: motive == 'g' ? 'Garantia' : 'Devolucion',
      articles:
        motive == 'n'
          ? []
          : billData.fItems
              ?.filter((item) => item.marc)
              .map((item) => ({ id: item.productId, cant: item.amount })),
    };
    if (numFact) {
      let numberFact = Number(numFact);
      if (!isNaN(numberFact)) {
        sendData.numFactAsoc = numberFact;
      } else {
        console.log(
          'el string Numero de factura no se puede convertir a un número.'
        );
      }
    }

    sendData.productsId = [];
    motive == 'n'
      ? null
      : billData.fItems.map((i) => {
          if (i.marc) {
            sendData.productsId.push(i.productId);
          }
        });
    dispatch(NewNCSellOrderRequest(sendData)).then((res) => {
      // console.log("res", res);
      printNC(res.payload, montoOfNC, montoPrNC, items, concept);
      rest.closeModal();
      dispatch(getMovementsByCurrentAcountIdX(filterMovements));
      // dispatch(getAcountById(currentAcountId))
      //   .then(() => {
      //     // dispatch(
      //     //   getMovementsByCurrentAcountId({
      //     //     currentAcountId: currentAcountId,
      //     //     rows: 10,
      //     //     page: 1,
      //     //     pendingFilter: true,
      //     //   })
      //     // )
      //     dispatch(getMovementsByCurrentAcountIdX(filterMovements))
      //       .then(() => {
      //         // console.log("ok");
      //       })
      //       .catch((err) => console.log(err));
      //   })
      //   .catch((err) => console.log(err));
      if (res.error) {
        Swal.fire({
          icon: 'error',
          title: 'No facturado',
          text: 'Ocurrió un error en el servidor',
        });
      }
    });
  };

  const searchFn = (e) => {
    dispatch(
      productClientRequest({
        currentAcountId: currentAcountId,
        text: e.target.value,
      })
    );
  };

  // useEffect(() => {
  //   dispatch(getOrderItemsRequest(filterOrdersId(listMov)[0]));
  //   return () => {
  //     dispatch(resetStatusRequest);
  //   };
  // }, []);
  useEffect(() => {
    dispatch(productClientRequest({ currentAcountId: currentAcountId }));
  }, []);

  useEffect(() => {
    dispatch(
      getBillItems({
        currentAcountId: currentAcountId,
        factNumber: '',
        oficial: selectTypeState == 'nc' ? 'True' : 'False',
      })
    );
    return () => {
      dispatch(resetBillItems(null));
    };
  }, [selectTypeState]);
  return (
    <NewNotaCredito
      {...rest}
      listMov={listMov}
      methods={methods}
      onSubmit={saveMoviment}
      selectState={selectState}
      setSelectState={setSelectState}
      selectMotivState={selectMotivState}
      setSelectMotivState={setSelectMotivState}
      setChecked={setChecked}
      checked={checked}
      itemList={itemList}
      marcToggle={marcToggle}
      searchFn={searchFn}
      selectTypeState={selectTypeState}
      setSelectTypeState={setSelectTypeState}
      searchBillItems={searchBillItems}
    />
  );
}

export default NewNCContainer;
