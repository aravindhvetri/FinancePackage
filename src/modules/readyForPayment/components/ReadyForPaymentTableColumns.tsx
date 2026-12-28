/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import { constants } from "../../../config/constants";
import styles from "../pages/ReadyForPayment/ReadyForPayment.module.scss";
import { IPaymentRequestData, ColumnConfig } from "../../../types/Types";
import { formatCurrency } from "../../../shared/utils/CommonUtils";
import CustomButton from "../../../shared/components/CustomButton/CustomButton";
import useReadyForPayment from "../hooks/useReadyForPayment";
import { IReadyForPaymentProps } from "../entities/types";

// Builds the ReadyForPayment table columns.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export const getReadyForPaymentTableColumns = (
  { context }: IReadyForPaymentProps,
  {
    requestPaymentData,
    vendorData,
    freelancerData,
    onRowSelect,
    hideRow,
    formatDate,
  }: ReturnType<typeof useReadyForPayment>,
) => {
  function rowRemarks(rowData: IPaymentRequestData) {
    // Vendor case
    if (rowData.VendorName?.VendorName) {
      const vendor = vendorData.find(
        (v) => v.VendorName === rowData.VendorName?.VendorName,
      );

      return <span>{vendor?.AdditionalDetails || "-"}</span>;
    }

    // Freelancer case
    if (rowData.PaymentFor?.FreelancerName) {
      const freelancer = freelancerData.find(
        (f) => f.FreelancerName === rowData.PaymentFor?.FreelancerName,
      );

      return <span>{freelancer?.AdditionalDetails || "-"}</span>;
    }

    return <span>-</span>;
  }

  function rowPaymentTo(rowData: IPaymentRequestData) {
    const paymentType = rowData.PaymentType;
    console.log("paymentTypeeee", paymentType);

    if (
      paymentType !== "Employee benefits" &&
      paymentType !== "Reimbursement" &&
      paymentType !== "Freelancer Payment"
    ) {
      console.log("rowDataaaa", rowData.VendorName);
      if (rowData.VendorName?.VendorName) {
        return <span>{rowData.VendorName.VendorName}</span>;
      }

      if (paymentType === "Salary") {
        return <span>{rowData.PersonName?.Title}</span>;
      }

      if (rowData.PaymentFor?.FreelancerName) {
        return <span>{rowData.PaymentFor.FreelancerName}</span>;
      }

      return <span>No selection</span>;
    }

    // Employee benefits / Reimbursement
    if (
      paymentType === "Employee benefits" ||
      paymentType === "Reimbursement"
    ) {
      return <span>{rowData.PersonName?.Title}</span>;
    }

    // Freelancer Payment
    if (paymentType === "Freelancer Payment") {
      return <span>{rowData.PaymentFor?.FreelancerName}</span>;
    }

    return <span>N/A</span>;
  }

  function rowApprovedAmount(rowData: IPaymentRequestData) {
    return <span>{formatCurrency(rowData.FinalApprovedAmount, rowData.PaymentCurrency)}</span>;
  }

  function rowFinalAmount(rowData: IPaymentRequestData) {
    const record = requestPaymentData.find(
      (item) => item.RequestID === rowData.Id,
    );

    const finalAmount = Number(record?.FinalAmount || 0);

    return <span>{formatCurrency(finalAmount, rowData.PaymentCurrency)}</span>;
  }

  function rowBalanceAmount(rowData: IPaymentRequestData) {
    //  Find current record (curRecord)
    const curRecord = requestPaymentData.find(
      (item) => item.RequestID === rowData.Id && item.FinalAmount !== null,
    );

    if (!curRecord) {
      return <span>{formatCurrency(0, rowData.PaymentCurrency)}</span>;
    }

    //  Sum of paid amounts
    const sumOfAmount = requestPaymentData
      .filter((item) => item.ParentReqPayID === curRecord.Id)
      .reduce((sum, item) => sum + Number(item.Amount || 0), 0);

    //  Balance
    const balance = Number(curRecord.FinalAmount || 0) - sumOfAmount;

    return <span>{formatCurrency(balance, rowData.PaymentCurrency)}</span>;
  }

  function rowStatus(rowData: IPaymentRequestData) {
    if (rowData.PaymentProcess === constants.PaymentProcess.Completed) {
      return (
        <span className={`${styles.statusBadge} ${styles.completedStatus}`}>
          Payment Completed
        </span>
      );
    }

    const hasRequest = requestPaymentData.some(
      (item) => item.RequestID === rowData.Id,
    );

    const relatedRequest = requestPaymentData.find(
      (item) => item.RequestID === rowData.Id,
    );

    const hasParent =
      relatedRequest &&
      requestPaymentData.some(
        (item) => item.ParentReqPayID === relatedRequest.Id,
      );

    const isPartiallyPaid =
      rowData.PaymentProcess === constants.PaymentProcess.Inprogress && hasRequest && hasParent;

    return (
      <span
        className={`${styles.statusBadge} ${
          isPartiallyPaid ? styles.partialStatus : styles.toBePaidStatus
        }`}
      >
        {isPartiallyPaid ? "Partially Paid" : "To be Paid"}
      </span>
    );
  }

  function rowRequestedBy(rowData: IPaymentRequestData) {
    const name = rowData.Author?.Title || rowData.PersonName?.Title || "-";
    const email = rowData.PersonName?.EMail;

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
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "50%",
              objectFit: "cover",
            }}
            onError={(e) =>
              ((e.target as HTMLImageElement).style.display = "none")
            }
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

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  function rowTaxableAmount(rowData: IPaymentRequestData) {
    const record = requestPaymentData.find(
      (item) => item.RequestID === rowData.Id,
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

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  function rowTDSAmount(rowData: IPaymentRequestData) {
    const record = requestPaymentData.find(
      (item) => item.RequestID === rowData.Id,
    );

    if (!record) {
      return <span>{formatCurrency(0, rowData.PaymentCurrency)}</span>;
    }

    const tds = Number(record.TDS || 0);

    return <span>{formatCurrency(tds, rowData.PaymentCurrency)}</span>;
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  function rowPayableAmount(rowData: IPaymentRequestData) {
    // Step 1: Find curRecord (same as LookUp)
    const curRecord = requestPaymentData.find(
      (item) =>
        item.RequestID === rowData.Id &&
        item.FinalAmount !== null &&
        item.FinalAmount !== undefined,
    );

    if (!curRecord) {
      return <span>{formatCurrency(0, rowData.PaymentCurrency)}</span>;
    }

    // Step 2: Sum child payments
    const sumOfAmount = requestPaymentData
      .filter((item) => item.ParentReqPayID === curRecord.Id)
      .reduce((sum, item) => sum + Number(item.Amount || 0), 0);

    // Step 3: Calculate payable amount
    const payableAmount = Number(curRecord.FinalAmount || 0) - sumOfAmount;

    return <span>{formatCurrency(payableAmount, rowData.PaymentCurrency)}</span>;
  }

  function rowAdvanceAmount(rowData: IPaymentRequestData) {
    // Step 1: find parent finance record
    const curRecord = requestPaymentData.find(
      (item) =>
        item.RequestID === rowData.Id &&
        item.FinalAmount !== null &&
        item.FinalAmount !== undefined,
    );

    if (!curRecord) {
      return <span>{formatCurrency(0, rowData.PaymentCurrency)}</span>;
    }

    // Step 2: sum child payments
    const advanceAmount = requestPaymentData
      .filter((item) => item.ParentReqPayID === curRecord.Id)
      .reduce((sum, item) => sum + Number(item.Amount || 0), 0);

    return <span>{formatCurrency(advanceAmount, rowData.PaymentCurrency)}</span>;
  }

  const columns: ColumnConfig[] = [
                {
                  header: "",
                  body: (rowData: IPaymentRequestData) => {
                    return (
                      <input
                        type="checkbox"
                        checked={rowData.selected}
                        onChange={(e) => onRowSelect(rowData)}
                        name="select"
                        id={rowData.Id.toString()}
                      />
                    );
                  },
                  style: { width: "48px", minWidth: "48px" },
                },
                {
                  field: "RequestID",
                  header: "Request Id",
                  style: { minWidth: "100px" },
                },
                {
                  field: "Date",
                  header: "Date",
                  style: { minWidth: "95px" },
                  body: (rowData) => <span>{formatDate(rowData.Date)}</span>,
                },
                {
                  header: "Payment To",
                  style: { minWidth: "140px" },
                  body: (rowData) => rowPaymentTo(rowData),
                },
                {
                  header: "Taxable Amount",
                  style: { minWidth: "125px" },
                  body: (rowData) => rowTaxableAmount(rowData),
                },

                {
                  //field: "CGSTAmount",
                  header: "CGST",
                  style: { minWidth: "105px" },
                  body: (rowData) => {
                    const record = requestPaymentData.find(
                      (item) => item.RequestID === rowData.Id,
                    );

                    return (
                      <span>{formatCurrency(record?.CGSTAmount || 0, rowData.PaymentCurrency)}</span>
                    );
                  },
                },
                {
                  //field: "IGSTAmount",
                  header: "IGST",
                  style: { minWidth: "105px" },
                  body: (rowData) => {
                    const record = requestPaymentData.find(
                      (item) => item.RequestID === rowData.Id,
                    );

                    return (
                      <span>{formatCurrency(record?.IGSTAmount || 0, rowData.PaymentCurrency)}</span>
                    );
                  },
                },
                {
                  //field: "SGST",
                  header: "SGST",
                  style: { minWidth: "105px" },
                  body: (rowData) => {
                    const record = requestPaymentData.find(
                      (item) => item.RequestID === rowData.Id,
                    );

                    return <span>{formatCurrency(record?.SGST || 0, rowData.PaymentCurrency)}</span>;
                  },
                },
                {
                  field: "FinalApprovedAmount",
                  header: "Invoice Amount",
                  style: { minWidth: "140px" },
                  body: (rowData) => rowApprovedAmount(rowData),
                },
                {
                  header: "TDS",
                  style: { minWidth: "105px" },
                  body: (rowData) => rowTDSAmount(rowData),
                },
                {
                  header: "Advance Amount",
                  style: { minWidth: "135px" },
                  body: (rowData) => rowAdvanceAmount(rowData),
                },
                {
                  header: "Payable Amount",
                  style: { minWidth: "140px" },
                  body: (rowData) => rowPayableAmount(rowData),
                },
                {
                  field: "",
                  header: "Status",
                  style: { minWidth: "170px" },
                  body: (rowData) => rowStatus(rowData),
                },
                {
                  header: "Hide",
                  style: { width: "60px", minWidth: "60px" },
                  body: (rowData) => (
                    <CustomButton
                      icon="pi pi-eye-slash"
                      text
                      onClick={() => hideRow(rowData.Id)}
                    />
                  ),
                },
                {
                  field: "",
                  header: "Requested By",
                  style: { minWidth: "145px" },
                  body: (rowData) => rowRequestedBy(rowData),
                },
                {
                  header: "Remarks",
                  style: { minWidth: "150px" },
                  body: (rowData) => rowRemarks(rowData),
                },
              ];

  return { columns };
};
