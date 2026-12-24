import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import SearchPickingOrderComponent from '../components/searchPickingOrder/SearchPickingOrderComponent';
import {
  getPickingOrderRequest,
  printPickingOrderRequest,
  updatePickingOrderRequest,
} from '../redux/clientPickingOrder';
import { selectPickingOrder } from '../request/clientRequest';
import Swal from 'sweetalert2';
import {
  getPrintAssets,
  printDocuments,
  renderPickingOrderDocument,
} from '../print';

function SearchPickingOrderContainer(props) {
  const pickings = useSelector((state) => state.pickingOrders);
  const [ventanaAbierta, setVentanaAbierta] = useState(null);
  const dispatch = useDispatch();

  const abrirNuevaVentana = async (pickingOrderId) => {
    const [pickingOrder, { logoCompany }] = await Promise.all([
      selectPickingOrder(pickingOrderId),
      getPrintAssets(),
    ]);
    const html = renderPickingOrderDocument({ pickingOrder, logoCompany });
    await printDocuments(html, {
      title: `NotaPedido_${pickingOrder?.id || pickingOrderId}`,
    });
    dispatch(printPickingOrderRequest(pickingOrderId));
  };

  const updatePicking = async (id) => {
    Swal.fire({
      title: 'Estás seguro?',
      text: 'El pedido está listo para facturarse',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Si, está listo',
    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(updatePickingOrderRequest({ id: id }))
          .then((res) => {
            if (res.error) {
              Swal.fire({
                icon: 'error',
                title: 'Oops...',
                text: res.error.message,
              });
            } else {
              Swal.fire('Actualizado', '', 'success');
            }
          })
          .catch((err) => {
            Swal.fire({
              icon: 'error',
              title: 'Oops...',
              text: err.message,
            });
          });
      }
    });
  };

  return (
    <SearchPickingOrderComponent
      printFn={abrirNuevaVentana}
      updatePicking={updatePicking}
    />
  );
}

export default SearchPickingOrderContainer;
