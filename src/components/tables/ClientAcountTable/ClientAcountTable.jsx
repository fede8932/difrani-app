import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-grid.css";
import "ag-grid-community/styles/ag-theme-quartz.css";
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  checkActive,
  convertirFechaISOaDDMMYYYYHHMM,
  getBillType,
  numberToString,
  selectStylesByDate,
} from "../../../utils";
import { Checkbox, Pagination, Select } from "semantic-ui-react";
import styles from "./clientAcountTables.module.css";
import {
  getPrintAssets,
  printDocuments,
  renderPayDetailDocument,
  reprintBill,
  reprintCreditNote,
} from "../../../print";
import {
  resetFilterMovements,
  setFilterMovements,
} from "../../../redux/filtersMovements";
import {
  getMovementsByCurrentAcountIdX,
  marcMovementsByCurrentAcountId,
  resetMovementsByCurrentAcountId,
} from "../../../redux/searchCurrentAcount";
import { MovTypeEnum } from "../../../enum/MovEnum";
import CustomModal from "../../../commonds/customModal/CustomModal";
import BillViewModalContainer from "../../../containers/BillViewModalContainer";
import { getBillByIdRequest } from "../../../request/billRequest";

const CustomComp = ({ data }) => {
  // console.log(data);
  const { list } = useSelector((state) => state.searchMovements).data
    ?.movements;
  // console.log(list[0])
  // return <></>
  const selectMov = list?.find((m) => m.id == data.id);
  const dispatch = useDispatch();
  const onClick = () => {
    dispatch(marcMovementsByCurrentAcountId(data.id));
  };
  return (
    <div className={styles.buttonContainer}>
      <Checkbox
        disabled={checkActive(data)}
        onChange={onClick}
        checked={selectMov?.marc}
      />
    </div>
  );
};

const CustomActionComp = ({ data }) => {
  // console.log(data)
  const [printLoading, setPrintLoading] = useState(false);
  const { client } = useSelector((state) => state.searchMovements)?.data
    ?.currentAcount;
  // console.log(client);
  const rePrint = async (bill) => {
    setPrintLoading(true);
    try {
      await reprintBill(bill, { ptoVta: data.ptoVta });
    } finally {
      setPrintLoading(false);
    }
  };
  const ncRePrint = async (nc) => {
    setPrintLoading(true);
    try {
      await reprintCreditNote(nc, { ptoVta: data.ptoVta });
    } finally {
      setPrintLoading(false);
    }
  };

  const printPayDetail = async (client, payData) => {
    const { logoCompany } = await getPrintAssets();
    const html = renderPayDetailDocument({ client, payData, logoCompany });
    await printDocuments(html, {
      title: `DetallePago_${payData?.id || ""}`,
    });
  };

  const payReprint = async (movement) => {
    printPayDetail(client, movement.payDetail);
  };
  return (
    <div className={styles.buttonContainer}>
      <CustomModal
        title={`Comprobante N° ${data.numComprobante}`}
        size="xl"
        actionButton={
          <button
            style={{ margin: "1px 0px 0px 7px" }}
            className={styles.iconButton}
            type="button"
          >
            <i className={`fa-solid fa-circle-info ${styles.blueIcon}`}></i>
          </button>
        }
        bodyModal={(props) => <BillViewModalContainer {...props} />}
        bodyProps={{ movId: data.id }}
      />
      <button
        style={{ margin: "1px 0px 0px 7px" }}
        className={styles.iconButton}
        type="button"
        onClick={() => {
          // console.log(data);
          if (data.billType == 2 || data.billType == 3 || data.billType == 8) {
            ncRePrint(data);
          }
          if (
            (data.billType == 0 && data.type != 2) ||
            data.billType == 1 ||
            data.billType == 6
          ) {
            rePrint(data);
          }
          if (data.type == 2) {
            payReprint(data);
          }
        }}
      >
        {false ? (
          <Spinner animation="border" size="sm" />
        ) : (
          <i className={`fa-solid fa-print ${styles.greenIcon}`}></i>
        )}
      </button>
    </div>
  );
};

function ClientAcountTable(props) {
  // console.log(props);
  const [printLoading, setPrintLoading] = useState(false);
  const dispatch = useDispatch();

  let columnInitialState = [
    {
      headerName: "Check",
      cellRenderer: (params) => <CustomComp data={params.data} />,
      flex: 0.5,
      filterParams: {
        filterOptions: ["contains"], // Solo opción 'contains'
        suppressFilterButton: true, // Ocultar el botón del menú del filtro
      },
    },
    {
      headerName: "Fecha",
      cellRenderer: (params) => (
        <span className={params.data.esOferta ? styles.greenRow : ""}>
          {convertirFechaISOaDDMMYYYYHHMM(params.data.fecha)}
        </span>
      ),
      flex: 1,
      filterParams: {
        filterOptions: ["contains"], // Solo opción 'contains'
        suppressFilterButton: true, // Ocultar el botón del menú del filtro
      },
    },
    {
      headerName: "Concepto",
      cellRenderer: (params) => (
        <span className={params.data.esOferta ? styles.greenRow : ""}>
          {getBillType(MovTypeEnum[params.data.type], params.data.billType)}
        </span>
      ),
      filter: false,
      flex: 1,
      sortable: false,
    },
    {
      headerName: "Factura/N-Crédito",
      cellRenderer: (params) => (
        <span className={params.data.esOferta ? styles.greenRow : ""}>
          {getBillType(MovTypeEnum[params.data.type], params.data.billType) !=
            "Pago" &&
          getBillType(MovTypeEnum[params.data.type], params.data.billType) !=
            "Descuento"
            ? params.data.numComprobante
            : "-"}
        </span>
      ),
      filter: false,
      flex: 1,
      sortable: false,
    },
    {
      headerName: "Factura Asoc.",
      cellRenderer: (params) => (
        <span className={params.data.esOferta ? styles.greenRow : ""}>
          {getBillType(MovTypeEnum[params.data.type], params.data.billType) ==
            "Pago" ||
          getBillType(MovTypeEnum[params.data.type], params.data.billType) ==
            "Nota de crédito" ||
          getBillType(MovTypeEnum[params.data.type], params.data.billType) ==
            "Devolución"
            ? params.data.bills.map((b, i) => {
                if (i > 0) {
                  return `-${b.numComprobante}`;
                }
                return b.numComprobante;
              })
            : "-"}
        </span>
      ),
      filter: false,
      flex: 1,
      sortable: false,
    },
    {
      headerName: "Cbte del Sist.",
      cellRenderer: (params) => (
        <span className={params.data.esOferta ? styles.greenRow : ""}>
          {params.data.payDetail?.id}
        </span>
      ),
      filter: false,
      flex: 1,
    },
    {
      headerName: "Cbte del Vdor.",
      cellRenderer: (params) => (
        <span className={params.data.esOferta ? styles.greenRow : ""}>
          {params.data.payDetail?.comprobanteVendedor}
        </span>
      ),
      filter: false,
      flex: 1,
    },
    {
      headerName: "Monto",
      cellRenderer: (params) => (
        <span
          className={params.data.esOferta ? styles.greenRow : ""}
        >{`$${numberToString(params.data.total)}`}</span>
      ),
      filter: false,
      flex: 1,
    },
    {
      headerName: "Pendiente",
      cellRenderer: (params) => (
        <span className={params.data.esOferta ? styles.greenRow : ""}>
          {params?.data?.saldoPend
            ? `$${numberToString(params?.data?.saldoPend)}`
            : "-"}
        </span>
      ),
      filter: false,
      flex: 1,
    },
    {
      headerName: "Acciones",
      cellRenderer: (params) => <CustomActionComp data={params.data} />,
      filter: false,
      flex: 1,
    },
  ];

  const [columnDefs, setColumnDefs] = useState(columnInitialState);

  const defaultColDef = useMemo(() => {
    return {
      // filter: "agTextColumnFilter",
      // floatingFilter: true,
    };
  }, []);

  const currentAcountState = useSelector((state) => state.searchMovements);

  const data = useMemo(() => {
    return currentAcountState.data;
  }, [currentAcountState.data?.currentAcount]);

  // console.log(data.movements);

  const filterMovements = useSelector((state) => state.filterMovementsOrder);
  // console.log(filterMovements);

  const selectChange = (e, d) => {
    dispatch(setFilterMovements({ name: "pageSize", value: d.value }));
  };
  const changePage = (e, d) => {
    dispatch(setFilterMovements({ name: "page", value: d.activePage }));
  };

  useEffect(() => {
    dispatch(getMovementsByCurrentAcountIdX(filterMovements))
      .then(() => {})
      .catch((err) => console.log(err));

    return () => {
      dispatch(resetMovementsByCurrentAcountId(null));
    };
  }, [filterMovements]);

  useEffect(() => {
    return () => {
      dispatch(resetFilterMovements());
    };
  }, []);

  return (
    <div
      className={"ag-theme-quartz"}
      style={{ height: 480, marginTop: "5px" }}
    >
      <AgGridReact
        rowData={data?.movements?.list}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        getRowClass={(params) =>
          params.data.pending
            ? styles[selectStylesByDate(params?.data?.fecha)]
            : ""
        }
      />
      <div className={styles.paginationContainer}>
        <span>{`Se encontraron ${data?.movements?.totalPages} páginas con ${data?.movements?.totalRows} resultados.`}</span>
        <div className={styles.pagination}>
          <div style={{ marginRight: "10px" }}>
            <Select
              width="10px"
              defaultValue={filterMovements.pageSize}
              onChange={selectChange}
              options={[
                { key: 50, value: 50, text: 50 },
                { key: 100, value: 100, text: 100 },
                { key: 500, value: 500, text: 500 },
                { key: 0, value: 0, text: "Todos" },
              ]}
            />
          </div>
          <Pagination
            boundaryRange={0}
            activePage={filterMovements.page}
            ellipsisItem={null}
            firstItem={null}
            lastItem={null}
            siblingRange={1}
            totalPages={data?.movements?.totalPages}
            onPageChange={changePage}
          />
        </div>
      </div>
    </div>
  );
}

export default ClientAcountTable;
