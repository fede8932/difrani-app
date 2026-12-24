import React, { useState } from 'react';
import RoleTableComponent from '../components/roleTable/RoleTableComponent';
import { UpdateStatusSellerRequest } from '../redux/searchSeller';
import { useDispatch } from 'react-redux';
import { UpdateStatusClientRequest } from '../redux/searchClient';
import {
  DeleteRepSupplierRequest,
  UpdateStatusSupplierRequest,
} from '../redux/searchSupplier';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router';
import { changeAmountBillItem } from '../redux/billItems';
import { reprintBill, reprintCreditNote } from '../print';

function RoleTableContainer(props) {
  const [printLoading, setPrintLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const alert = (id, type) => {
    const text =
      type !== 'repSupplier'
        ? 'Vas a cambiar el estado de un usuario'
        : 'Vas a cambiar el estado de un representante';
    const confirmButtonText =
      type !== 'repSupplier' ? 'Si, actualizar' : 'Si, actualizar';
    Swal.fire({
      title: 'Estas seguro?',
      text: text,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: confirmButtonText,
    }).then((result) => {
      if (result.isConfirmed) {
        switch (type) {
          case 'seller':
            dispatch(UpdateStatusSellerRequest(id)).then((res) => {
              if (res?.error) {
                Swal.fire(
                  'Error!',
                  res.error.message || 'No se pudo cambiar el estado del vendedor',
                  'error'
                );
              } else {
                Swal.fire(
                  'Actualizado!',
                  'Has cambiado el estado exitosamente',
                  'success'
                );
              }
            }).catch((err) => {
              const errorMessage = err?.message || 'Ocurrió un error al cambiar el estado';
              Swal.fire(
                'Error!',
                errorMessage,
                'error'
              );
            });
            break;
          case 'client':
            dispatch(UpdateStatusClientRequest(id)).then(() => {
              Swal.fire(
                'Actualizado!',
                'Has cambiado el estado exitosamente',
                'success'
              );
            });
            break;
          case 'supplier':
            dispatch(UpdateStatusSupplierRequest(id)).then(() => {
              Swal.fire(
                'Actualizado!',
                'Has cambiado el estado exitosamente',
                'success'
              );
            });
            break;
          case 'repSupplier':
            dispatch(DeleteRepSupplierRequest(id)).then(() => {
              Swal.fire(
                'Actualizado!',
                'Has cambiado el estado exitosamente',
                'success'
              );
            });
            break;
          default:
            console.log('El valor no coincide con ningún caso');
        }
      }
    });
  };
  const viewAcount = (acountId, type) => {
    navigate(`/search/acount/${type}/${acountId}`);
  };

  const handleChangeCantNC = (event, id) => {
    const newValue = event.target.value;
    dispatch(changeAmountBillItem({ amount: newValue, itemId: id }));
  };

  const ncRePrint = async (nc) => {
    setPrintLoading(true);
    try {
      await reprintCreditNote(nc);
    } finally {
      setPrintLoading(false);
    }
  };

  const rePrint = async (bill) => {
    setPrintLoading(true);
    try {
      await reprintBill(bill);
    } finally {
      setPrintLoading(false);
    }
  };

  return (
    <RoleTableComponent
      {...props}
      rePrint={rePrint}
      statusToogle={alert}
      viewAcount={viewAcount}
      handleChangeCantNC={handleChangeCantNC}
      printLoading={printLoading}
      ncRePrint={ncRePrint}
    />
  );
}

export default RoleTableContainer;
