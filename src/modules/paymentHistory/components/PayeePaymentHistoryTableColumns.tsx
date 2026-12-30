/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import { formatCurrency } from "../../../shared/utils/CommonUtils";
import usePayeePaymentHistory from "../hooks/usePayeePaymentHistory";
import { IPayeePaymentHistoryProps } from "../entities/types";
import { ColumnConfig } from "../../../types/Types";

// Builds the PayeePaymentHistory table columns.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export const getPayeePaymentHistoryTableColumns = (
  _props: IPayeePaymentHistoryProps,
  {
    renderAmountOrDash,
  }: ReturnType<typeof usePayeePaymentHistory>,
) => {

  const columns: ColumnConfig[] = [
                {
                  field: "requestId",
                  header: "Request ID",
                  style: { minWidth: "130px" },
                },

                {
                  field: "paymentTo",
                  header: "Payment To",
                  style: { minWidth: "170px" },
                },
                {
                  field: "paymentType",
                  header: "Payment Type",
                  style: { minWidth: "165px" },
                },
                {
                  header: "Invoice Amount",
                  body: (rowData) =>
                    renderAmountOrDash(rowData.finalApprovedAmount, rowData.PaymentCurrency),
                  style: { minWidth: "150px" },
                },
                {
                  header: "CGST",
                  body: (rowData) => renderAmountOrDash(rowData.cgst, rowData.PaymentCurrency),
                  style: { minWidth: "115px" },
                },
                {
                  header: "SGST",
                  body: (rowData) => renderAmountOrDash(rowData.sgst, rowData.PaymentCurrency),
                  style: { minWidth: "115px" },
                },
                {
                  header: "IGST",
                  body: (rowData) => renderAmountOrDash(rowData.igst, rowData.PaymentCurrency),
                  style: { minWidth: "115px" },
                },
                {
                  header: "TDS",
                  body: (rowData) => renderAmountOrDash(rowData.tds, rowData.PaymentCurrency),
                  style: { minWidth: "115px" },
                },
                {
                  header: "Paid Amount",
                  body: (rowData) =>
                    rowData.amount ? formatCurrency(rowData.amount, rowData.PaymentCurrency) : "-",
                  style: { minWidth: "150px" },
                },
                {
                  header: "Account",
                  body: (rowData) => rowData.account || "-",
                  style: { minWidth: "180px" },
                },
                {
                  header: "Paid Date",
                  body: (rowData) => rowData.date || "-",
                  style: { minWidth: "130px" },
                },
              ];

  return { columns };
};
