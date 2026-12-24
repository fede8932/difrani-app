import React, { useState } from 'react';
import LongTableComponent from '../components/longTable/LongTableComponent';
import { useDispatch } from 'react-redux';
import { getBuyOrderRequest } from '../redux/newOrder';
import { useNavigate } from 'react-router';
import { getOrderItemsRequest } from '../redux/addOrderItems';
import { printOrderBillById } from '../print';
import Swal from 'sweetalert2';
import {
  cancelOrderById,
  deleteOrderById,
  updateOrderConfirmById,
} from '../redux/searchOrders';
import { deleteOrderAjust } from '../request/orderAjustRequest';
import { getClientIdRequest } from '../redux/client';

function LongTableContainer(props) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const setOrder = (id, clientId) => {
    dispatch(getBuyOrderRequest(id)).then(({ payload }) => {
      dispatch(getOrderItemsRequest(payload.id)).then((res) => {
        if (!clientId) {
          navigate('/edit/buy');
        } else {
          dispatch(getClientIdRequest(clientId)).then(() => {
            navigate('/edit/sell');
          });
        }
      });
    });
  };
  const deleteOrder = (orderId) => {
    Swal.fire({
      title: 'Estás Seguro?',
      text: 'Vas a eliminar la orden',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Si, eliminar!',
    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(deleteOrderById(orderId)).then(() => {
          Swal.fire(
            'Eliminado!',
            'Se ha eliminado la orden exitosamente',
            'success'
          );
        });
      }
    });
  };
  const cancelOrder = (orderId) => {
    Swal.fire({
      title: 'Estás Seguro?',
      text: 'Vas a cancelar la orden',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Si, cancelar!',
    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(cancelOrderById({ orderId: orderId, status: 'Cancel' })).then(
          () => {
            deleteOrderAjust(orderId);
            Swal.fire(
              'Orden cancelada!',
              'Has cancelado la orden exitosamente',
              'success'
            );
          }
        );
      }
    });
  };
  const receptOrder = async (id) => {
    dispatch(getBuyOrderRequest(id)).then(() => {
      // navigate("/search/buy/addfac");
      navigate('/search/buy/confirm');
    });
  };
  const printBill = async (id) => {
    await printOrderBillById(id, props.buyOrderSelect?.buyOrderSelected);
  };
  return (
    <LongTableComponent
      {...props}
      setBuyOrder={setOrder}
      deleteOrder={deleteOrder}
      cancelOrder={cancelOrder}
      reception={receptOrder}
      printBill={printBill}
    />
  );
}

export default LongTableContainer;
