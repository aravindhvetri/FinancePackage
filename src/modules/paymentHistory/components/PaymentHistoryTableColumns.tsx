/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "../pages/PaymentHistory/PaymentHistory.module.scss";
import { IPaymentRequestData, ColumnConfig } from "../../../types/Types";
import { formatCurrency } from "../../../shared/utils/CommonUtils";
import usePaymentHistory from "../hooks/usePaymentHistory";
import { IPaymentHistoryProps } from "../entities/types";

// Builds the PaymentHistory table columns.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export const getPaymentHistoryTableColumns = (
  { context }: IPaymentHistoryProps,
  {
    requestPaymentData,
  }: ReturnType<typeof usePaymentHistory>,
) => {
  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  function rowTaxableAmount(rowData: IPaymentRequestData) {
    const record = requestPaymentData.find(
      (item) => item.Id === rowData.Id, //item.RequestID === rowData.Id,
    );

    if (!record) {
      return <span>{formatCurrency(rowData.FinalApprovedAmount, rowData.PaymentCurrency)}</span>;
    }

    const cgst = Number(record.CGSTAmount || 0);
    const sgst = Number(record.SGST || 0);
    const igst = Number(record.IGSTAmount || 0);

    const totalGST = cgst + sgst + igst;

    const taxableAmount =
      totalGST > 0
        ? Number(rowData.FinalApprovedAmount || 0) - totalGST
        : Number(rowData.FinalApprovedAmount || 0);
    return <span>{formatCurrency(taxableAmount, rowData.PaymentCurrency)}</span>;
  }

  function rowGSTAmount(rowData: IPaymentRequestData) {
    const record = requestPaymentData.find(
      (item) => item.Id === rowData.Id, //item.RequestID === rowData.Id,
    );

    if (!record) {
      return <span>{formatCurrency(0, rowData.PaymentCurrency)}</span>;
    }

    const cgst = Number(record.CGSTAmount || 0);
    const sgst = Number(record.SGST || 0);
    const igst = Number(record.IGSTAmount || 0);

    const totalGST = cgst + sgst + igst;

    return <span>{formatCurrency(totalGST, rowData.PaymentCurrency)}</span>;
  }

  function rowApprovedAmount(rowData: IPaymentRequestData) {
    return <span>{formatCurrency(rowData.FinalApprovedAmount, rowData.PaymentCurrency)}</span>;
  }

  function rowTDSAmount(rowData: IPaymentRequestData) {
    const record = requestPaymentData.find(
      (item) => item.Id === rowData.Id, //item.RequestID === rowData.Id,
    );
    if (!record) {
      return <span>-</span>;
    }
    const tds = Number(record.TDS);
    return <span>{tds ? formatCurrency(tds, rowData.PaymentCurrency) : "-"}</span>;
  }

  function rowOtherDeductions(rowData: IPaymentRequestData) {
    const record = requestPaymentData.find(
      (item) => item.Id === rowData.Id, //item.RequestID === rowData.Id,
    );
    if (!record) {
      return <span>-</span>;
    }
    const otherDeductions = record.OtherDeductions;
    return (
      <span>{otherDeductions ? formatCurrency(otherDeductions, rowData.PaymentCurrency) : "-"}</span>
    );
  }

  /* const rowExpansionTemplate = (rowData: any) => {
    return (
      <CustomTable
        value={rowData.children}
        dataKey="date"
        loading={false}
        paginator={false}
        rows={5}
        emptyMessage="No partial payments"
        columns={[
          { field: "date", header: "Date" },
          {
            field: "amount",
            header: "Paid Amount",
            body: (rowData: any) => formatCurrency(rowData.amount, rowData.PaymentCurrency),
          },
          {
            field: "accountType",
            header: "Account",
          },
          {
            field: "reference",
            header: "Reference",
          },
          {
            field: "remarks",
            header: "Remarks",
          },
        ]}
      />
    );
  };*/

  const rowExpansionTemplate = (rowData: any) => {
    return (
      <div
        style={{
          padding: "12px 20px",
          background: "#f4fbfc", //"#f8fafc",
          borderLeft: "4px solid #22c55e",
        }}
      >
        {rowData.children.map((child: any, index: number) => (
          <div
            key={index}
            style={{
              display: "grid",
              gridTemplateColumns: "140px 160px 300px 300px auto",
              padding: "8px 0",
              borderBottom:
                index !== rowData.children.length - 1
                  ? "1px solid #e5e7eb"
                  : "none",
              fontSize: "13px",
              color: "#505050",
            }}
          >
            <div>
              <strong className={styles.nestedLbl}>Date :</strong>{" "}
              {child.date || "-"}
            </div>

            <div>
              <strong className={styles.nestedLbl}>Paid :</strong>{" "}
              {formatCurrency(child.amount, rowData.PaymentCurrency)}
            </div>

            <div>
              <strong className={styles.nestedLbl}>Account :</strong>{" "}
              {child.accountType || "-"}
            </div>

            <div>
              <strong className={styles.nestedLbl}>Reference :</strong>{" "}
              {child.reference || "-"}
            </div>

            <div>
              <strong className={styles.nestedLbl}>Remarks :</strong>{" "}
              {child.remarks || "-"}
            </div>
          </div>
        ))}
      </div>
    );
  };

  function rowRequestedBy(rowData: any) {
    const name = rowData.personName || "-";
    const email = rowData.personEmail;

    const imageUrl = email
      ? `${context.pageContext.web.absoluteUrl}/_layouts/15/userphoto.aspx?size=S&accountname=${email}`
      : "";

    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
        }}
      >
        {email ? (
          <img
            src={imageUrl}
            alt={name}
            onError={(e) =>
              ((e.target as HTMLImageElement).style.display = "none")
            }
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              objectFit: "cover",
            }}
          />
        ) : (
          <div
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              background: "#e2e8f0",
            }}
          />
        )}

        <span>{name}</span>
      </div>
    );
  }

  const columns: ColumnConfig[] = [
                {
                  expander: (rowData) => rowData.children?.length > 1,
                  style: { width: "48px", minWidth: "48px" },
                },
                {
                  field: "requestID",
                  header: "Request Id",
                  style: { minWidth: "125px" },
                },
                {
                  header: "Date",
                  body: (rowData) =>
                    rowData.children?.length === 1
                      ? rowData.date || "-"
                      : rowData.children?.length === 0
                        ? rowData.date || "-"
                        : "-",
                  style: { minWidth: "110px" },
                },
                {
                  field: "paymentTo",
                  header: "Payment To",
                  style: { minWidth: "180px" },
                },
                {
                  header: "Taxable Amount",
                  body: (rowData) => rowTaxableAmount(rowData),
                  style: { minWidth: "150px" },
                },
                /*{
              header: "GST",
              body: (rowData) => rowGSTAmount(rowData),
            },*/
                {
                  header: "CGST",
                  body: (rowData) =>
                    rowData.cgst ? formatCurrency(rowData.cgst, rowData.PaymentCurrency) : "-",
                  style: { minWidth: "100px" },
                },
                {
                  header: "SGST",
                  body: (rowData) =>
                    rowData.sgst ? formatCurrency(rowData.sgst, rowData.PaymentCurrency) : "-",
                  style: { minWidth: "100px" },
                },
                {
                  header: "IGST",
                  body: (rowData) =>
                    rowData.igst ? formatCurrency(rowData.igst, rowData.PaymentCurrency) : "-",
                  style: { minWidth: "100px" },
                },
                {
                  field: "FinalApprovedAmount",
                  header: "Invoice Amount",
                  body: (rowData) => rowApprovedAmount(rowData),
                  style: { minWidth: "160px" },
                },
                {
                  header: "TDS",
                  body: (rowData) => rowTDSAmount(rowData),
                  style: { minWidth: "100px" },
                },
                {
                  header: "Other Deductions",
                  body: (rowData) => rowOtherDeductions(rowData),
                  style: { minWidth: "150px" },
                },
                {
                  header: "Paid Amount",
                  body: (rowData) => formatCurrency(rowData.totalPaid, rowData.PaymentCurrency),
                  style: { minWidth: "150px" },
                },
                {
                  //field: "accountType",
                  header: "Account",
                  body: (rowData) => rowData.accountType || "-",
                  style: { minWidth: "180px" },
                },
                {
                  //field: "date",
                  header: "Paid Date",
                  //body: (rowData) => rowData.date || "-",
                  body: (rowData) =>
                    rowData.children?.length === 1
                      ? rowData.date || "-"
                      : rowData.children?.length === 0
                        ? rowData.date || "-"
                        : "-",
                  style: { minWidth: "120px" },
                },
                //{ field: "personName", header: "Requested By" },
                {
                  header: "Requested By",
                  body: (rowData) => rowRequestedBy(rowData),
                  style: { minWidth: "180px" },
                },
              ];

  return { columns, rowExpansionTemplate };
};
