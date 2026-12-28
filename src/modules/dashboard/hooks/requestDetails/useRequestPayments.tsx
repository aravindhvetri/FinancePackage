/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import {
  formatCurrencyINR,
  formatDateDDMMYY,
  formatCGST,
} from "../../utils/paymentFormatUtils";
import { IRequestPaymentsProps } from "../../entities/types";
import { useMemo } from "react";

// Data and state layer for RequestPayments.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useRequestPayments = ({ selectedRow, allRequestPayments }: IRequestPaymentsProps) => {
  console.log("demo", selectedRow);

  const payment = useMemo(() => {
    if (!selectedRow || !allRequestPayments?.length) return undefined;

    return allRequestPayments.find((p?: any) => p.RequestID === selectedRow.ID);
  }, [selectedRow, allRequestPayments]);

  const paymentGallery = React.useMemo(() => {
    if (!payment || !allRequestPayments?.length) return [];

    return allRequestPayments.filter(
      (p?: any) => p.ParentReqPayID === payment.ID,
    );
  }, [payment, allRequestPayments]);







  return {
    payment,
    paymentGallery,
    formatCurrencyINR: (value?: number) =>
      formatCurrencyINR(value, selectedRow?.PaymentCurrency),
    formatDateDDMMYY,
    formatCGST: (value?: number, isGST?: boolean) =>
      formatCGST(value, isGST, selectedRow?.PaymentCurrency),
  };
};

export default useRequestPayments;
