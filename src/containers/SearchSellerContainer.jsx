import React, { useEffect, useState } from 'react';
import SearchSellerComponent from '../components/searchSeller/SearchSellerComponent';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { getSellersByTextRequest } from '../redux/searchSeller';
import { getPendingBySellerReq } from '../request/movNoApplyRequest';
import {
  getPrintAssets,
  printDocuments,
  renderSellerAccountsReportDocument,
} from '../print';

function SearchSellerContainer(props) {
  const methods = useForm();
  const dispatch = useDispatch();
  const [page, setPage] = useState(1);
  const [text, setText] = useState(null);

  const searchSeller = (data) => {
    setText(data.text);
    setPage(1)
    // const carcterInicial = parseInt(data.text.substring(0, 1), 10);
    // if (isNaN(carcterInicial)) {
    //   data.by = 'name';
    // } else {
    //   data.by = 'cuil';
    // }
    // data.page = 1;
    // data.pageSize = 10;
    // data.orderByColumn = 'id';
    // console.log(data);
    // dispatch(getSellersByTextRequest(data));
  };
  const result = useSelector((state) => state.searchSellers);

  useEffect(() => {
    let data = {
      text: text,
      by: 'cuil',
      page: page,
      pageSize: 10,
      orderByColumn: 'id',
    };
    if (text) {
      const carcterInicial = parseInt(text?.substring(0, 1), 10);
      if (isNaN(carcterInicial)) {
        data.by = 'name';
      } else {
        data.by = 'cuil';
      }
    }
    dispatch(getSellersByTextRequest(data));
  }, [page, text]);

  const resetSearch = () => {
    const data = {
      text: 'null',
      by: 'cuil',
      page: 1,
      pageSize: 10,
      orderByColumn: 'id',
    };
    dispatch(getSellersByTextRequest(data));
  };

  const clientsResumePrint = async (sellerId) => {
    try {
      const [{ cuil, user, clients }, { logoCompany }] = await Promise.all([
        getPendingBySellerReq(sellerId),
        getPrintAssets(),
      ]);

      const html = renderSellerAccountsReportDocument({
        cuil,
        name: user.name,
        lastName: user.lastName,
        clients,
        logoCompany,
      });

      await printDocuments(html, {
        title: `CtasCtes_${user.lastName || 'Vendedor'}`,
      });
    } catch (err) {
      throw err;
    } finally {
    }
  };

  const changePage = (p) => {
    setPage(p);
  };

  return (
    <SearchSellerComponent
      methods={methods}
      onSubmit={searchSeller}
      result={result}
      resetSearch={resetSearch}
      clientsResumePrint={clientsResumePrint}
      changePage={changePage}
    />
  );
}

export default SearchSellerContainer;
