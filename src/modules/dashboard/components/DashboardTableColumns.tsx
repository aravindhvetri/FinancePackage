/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "../pages/Dashboard/Dashboard.module.scss";
import {
  IPaymentRequestData,
  ICommonPageProps,
  ColumnConfig,
} from "../../../types/Types";
import { formatCurrency } from "../../../shared/utils/CommonUtils";
import ActionButtons from "../../../shared/components/ActionButtons/ActionButtons";
import useDashboard from "../hooks/useDashboard";

// Builds the Dashboard table columns.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export const getDashboardTableColumns = (
  { context }: ICommonPageProps,
  {
    activeTab,
    status,
    paymentType,
    getDueStatus,
    toggleReviewFlag,
    onCloneRequestClick,
    getStatusDetails,
    getMyRequestStatus,
  }: ReturnType<typeof useDashboard>,
  onViewFilesClick: (request: IPaymentRequestData) => Promise<void>,
) => {
  // const [selectedInvoice, setSelectedInvoice] = useState<string | null>(null);
  // const [showCategoryModal, setShowCategoryModal] = useState(false);
  // const [newCategoryName, setNewCategoryName] = useState("");
  // const [newSubCategoryName, setNewSubCategoryName] = useState("");

  const ellipsisTemplate = (
    value?: string,
    maxWidth: string = "120px",
    cellClassName?: string,
  ) => (
    <span
      className={`${styles.ellipsisCell}${
        cellClassName ? ` ${cellClassName}` : ""
      }`}
      style={{ maxWidth }}
      title={value || ""}
    >
      {value || "-"}
    </span>
  );

  // File icon that opens the files popup without triggering the row click.
  function rowFiles(rowData: IPaymentRequestData): JSX.Element {
    return (
      <button
        type="button"
        className={styles.filesBtn}
        title="View files"
        aria-label={`View files of request ${rowData.RequestID}`}
        onClick={(e) => {
          e.stopPropagation();
          // eslint-disable-next-line @typescript-eslint/no-floating-promises
          onViewFilesClick(rowData);
        }}
      >
        <i className="fa-solid fa-paperclip" />
      </button>
    );
  }

  function rowFlag(rowData: IPaymentRequestData) {
    return (
      <i
        className="fa-solid fa-flag"
        style={{
          cursor: "pointer",
          color: rowData.MarkedAsReview ? "red" : "#cbd5e1",
        }}
        onClick={(e) => {
          e.stopPropagation();
          // eslint-disable-next-line @typescript-eslint/no-floating-promises
          toggleReviewFlag(rowData);
        }}
      />
    );
  }

  function rowDate(rowData: IPaymentRequestData) {
    const formattedDate = rowData.Date
      ? new Date(rowData.Date).toLocaleDateString("en-GB")
      : "-";

    return ellipsisTemplate(formattedDate, "100px", styles.mutedCell);
  }

  function rowApprovedAmount(rowData: any) {
    return ellipsisTemplate(
      formatCurrency(rowData.FinalApprovedAmount, rowData.PaymentCurrency) || "-",
      "140px",
      styles.amountCell,
    );
  }

  function rowRequestedAmount(rowData: any) {
    return ellipsisTemplate(
      formatCurrency(rowData.Amount, rowData.PaymentCurrency) || "-",
      "140px",
      styles.amountCell,
    );
  }

  function rowRequestedBy(rowData: any) {
    const name = rowData.RequestBy || rowData.PersonName?.Title || "-";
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

        <span className={styles.requestedByName}>{name}</span>
      </div>
    );
  }

  function rowReqAmount(rowData: any) {
    return ellipsisTemplate(formatCurrency(rowData.ReqAmount, rowData.PaymentCurrency) || "-", "100px");
  }

  function rowTdsAmount(rowData: any) {
    return ellipsisTemplate(formatCurrency(rowData.TDS, rowData.PaymentCurrency) || "-", "100px");
  }

  function rowODAmount(rowData: any) {
    return ellipsisTemplate(
      formatCurrency(rowData.OtherDeduction, rowData.PaymentCurrency) || "-",
      "100px",
    );
  }

  function rowFinalAmount(rowData: any) {
    return ellipsisTemplate(
      formatCurrency(rowData.FinalAmount, rowData.PaymentCurrency) || "-",
      "100px",
    );
  }

  // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
  function rowPaymentTo(rowData: IPaymentRequestData) {
    const category = rowData.PaymentType;

    // Employee benefits / Reimbursement / Salary
    if (
      category === "Employee benefits" ||
      category === "Reimbursement" ||
      category === "Salary"
    ) {
      return (
        <span className={styles.paymentToCell}>
          {rowData.PersonName?.Title || "-"}
        </span>
      );
    }

    // Freelancer Payment
    if (category === "Freelancer Payment") {
      return (
        <span className={styles.paymentToCell}>
          {rowData.PaymentFor?.FreelancerName || "-"}
        </span>
      );
    }

    // Vendor based categories
    if (
      [
        "Vendor Payments",
        "Group health insurance",
        "Transfer of funds-miscellaneous",
        "Labour Welfare Fund",
        "EB bills",
        "Telecommunication and internet Expenses",
        "Rent",
        "PF",
        "ESI",
        "Professional tax",
        "GST",
        "TDS",
      ].includes(category || "")
    ) {
      return (
        <span className={styles.paymentToCell}>
          {rowData.VendorName?.VendorName || "-"}
        </span>
      );
    }

    return <span className={styles.paymentToCell}>-</span>;
  }

  const rowActions = (rowData: IPaymentRequestData) => {
    return (
      <div className={styles.rowActionsWrapper}>
        <ActionButtons
          buttons={[
            {
              variants: ["icon", "transparent"],
              icon: "pi pi-clone",
              onClick: () => onCloneRequestClick(rowData),
              tooltip: "Clone",
              tooltipOptions: { position: "top" },
            },
          ]}
        />
      </div>
    );
  };

  function rowStatus(rowData: IPaymentRequestData) {
    // 👉 If Scheduled tab
    if (activeTab === 1) {
      const dueText = getDueStatus(rowData.PaymentScheduledDate);

      return (
        <span
          className={`${styles.statusBadge} ${styles.scheduledStatus}`}
          style={{
            backgroundColor: "#fef3c7",
            color: "#92400e",
          }}
        >
          {dueText}
        </span>
      );
    }

    // Default existing logic
    const status =
      activeTab === 3 || activeTab === 4
        ? getMyRequestStatus(rowData)
        : getStatusDetails(rowData);

    return (
      <span
        className={`${styles.statusBadge} ${
          status.text === "Payment Completed"
            ? styles.completedStatus
            : status.text === "Partially Paid"
              ? styles.partialStatus
              : ""
        }`}
        style={{
          backgroundColor: status.bgColor,
          color: status.color,
        }}
      >
        {status.text}
      </span>
    );
  }

  function rowSubCategory(rowData: IPaymentRequestData) {
    const paymentType = rowData.PaymentType;

    // Vendor / Freelancer
    if (
      paymentType === "Vendor Payments" ||
      paymentType === "Freelancer Payment"
    ) {
      return (
        <span className={styles.mutedCell}>{rowData.TypeOfService || "-"}</span>
      );
    }

    // N/A cases
    if (
      paymentType === "Transfer of funds-miscellaneous" ||
      paymentType === "Labour Welfare Fund"
    ) {
      return <span className={styles.mutedCell}>N/A</span>;
    }

    // Month/Year cases
    if (
      ["ESI", "Salary", "PF", "TDS", "GST", "Professional tax"].includes(
        paymentType || "",
      )
    ) {
      return (
        <span className={styles.mutedCell}>
          {rowData.SubcategoryDate || "-"}
        </span>
      );
    }

    // Subcategory lookup cases
    return (
      <span className={styles.mutedCell}>
        {rowData.RequestForsubCategory?.Subcategory || "-"}
      </span>
    );
  }

  const completedColumns: ColumnConfig[] = [
                {
                  field: "RequestID",
                  header: "Request Id",
                  body: (rowData) =>
                    ellipsisTemplate(rowData.RequestID, "100px"),
                },
                {
                  field: "RequestBy",
                  header: "Requested By",
                  body: (rowData) => rowRequestedBy(rowData),
                },
                {
                  field: "RequestFor",
                  header: "Category",
                  body: (rowData) =>
                    ellipsisTemplate(rowData.RequestFor, "120px"),
                },
                {
                  field: "ReqAmount",
                  header: "Requested Amount",
                  body: (rowData) => rowReqAmount(rowData),
                },
                {
                  field: "TDS",
                  header: "TDS",
                  body: (rowData) => rowTdsAmount(rowData),
                },

                {
                  field: "OtherDeduction",
                  header: "Other Deduction",
                  body: (rowData) => rowODAmount(rowData),
                },
                { field: "GSDAmount", header: "GST Amount" },
                {
                  field: "FinalAmount",
                  header: "Final Amount",
                  body: (rowData) => rowFinalAmount(rowData),
                },
              ];

  const columns: ColumnConfig[] = [
                {
                  field: "RequestID",
                  header: "Request Id",
                  style: { minWidth: "112px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.RequestID,
                      "100px",
                      styles.requestIdCell,
                    ),
                },
                {
                  field: "Date",
                  header: "Date",
                  style: { minWidth: "112px" },
                  body: (rowData) => rowDate(rowData),
                },
                {
                  field: "PaymentType",
                  header: "Category",
                  style: { minWidth: "155px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.PaymentType,
                      "135px",
                      styles.mutedCell,
                    ),
                },
                {
                  field: "",
                  header: "Sub-Category",
                  style: { minWidth: "150px" },
                  body: (rowData) => rowSubCategory(rowData),
                },
                {
                  header: "Payment To",
                  style: { minWidth: "165px" },
                  body: (rowData) => rowPaymentTo(rowData),
                },
                ...(activeTab === 3
                  ? [
                      {
                        field: "Amount",
                        header: "Requested Amount",
                        style: { minWidth: "155px" },
                        body: (rowData: any) =>
                          rowData?.Amount
                            ? formatCurrency(
                                rowData.Amount,
                                rowData.PaymentCurrency,
                              )
                            : "-",
                      },
                    ]
                  : []),
                ...(activeTab === 4
                  ? [
                      {
                        field: "Amount",
                        header: "Requested Amount",
                        style: { minWidth: "155px" },
                        body: (rowData: any) => rowRequestedAmount(rowData),
                      },
                    ]
                  : []),
                ...(activeTab !== 3
                  ? [
                      {
                        field: "FinalApprovedAmount",
                        header: "Approved Amount",
                        style: { minWidth: "155px" },
                        body: (rowData: any) => rowApprovedAmount(rowData),
                      },
                    ]
                  : []),
                //{ field: "PaymentProcess", header: "Status" },
                {
                  field: "PaymentProcess",
                  header: "Status",
                  style: { minWidth: "180px" },
                  body: (rowData) => rowStatus(rowData),
                },
                {
                  field: "PersonName",
                  header: "Requested By",
                  style: { minWidth: "175px" },
                  body: (rowData) => rowRequestedBy(rowData),
                },
                // Pending Approval tab only.
                ...(activeTab === 3
                  ? [
                      {
                        header: "",
                        style: { width: "56px", minWidth: "56px" },
                        body: (rowData: any) => rowFiles(rowData),
                      },
                    ]
                  : []),

                ...(activeTab === 0 || activeTab === 1
                  ? [
                      {
                        header: "",
                        style: { width: "48px", minWidth: "48px" },
                        body: (rowData: any) => rowFlag(rowData),
                      },
                    ]
                  : []),
                //{ header: "Actions", body: (rowData) => rowActions(rowData) },
                ...(activeTab === 4
                  ? [
                      {
                        header: "Actions",
                        style: { minWidth: "90px" },
                        body: (rowData: any) => rowActions(rowData),
                      },
                    ]
                  : []),
              ];

  return { completedColumns, columns };
};
