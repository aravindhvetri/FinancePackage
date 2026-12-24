import * as React from "react";
import { useEffect, useMemo, useState } from "react";
import styles from "./PaymentHistoryForVendorOrFreelancerStyles.module.scss";
import Table from "../Table/Table";
import {
  fetchPaymentRequests,
  fetchRequestPayment,
} from "../../../../CommonServices/PaymentRequestService";
import * as XLSX from "xlsx";
import * as FileSaver from "file-saver";
import { formatCurrency } from "../../../../utils/number";
import loaderLogo from "../../../../assets/TechnoRUCSLogo.png";
import InputField from "../InputField/InputField";

interface PaymentHistoryDashboardProps {
  context: any;
  navigateType: "vendor" | "freelancer";
  navigateId: number | null;
  onBack: () => void;
}

function PaymentHistoryForVendorOrFreelancerDashboard({
  context,
  navigateType,
  navigateId,
  onBack,
}: PaymentHistoryDashboardProps) {
  const [mergedData, setMergedData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [searchText, setSearchText] = useState("");

  const monthOptions = [
    { label: "All Months", value: "" },
    { label: "January", value: 1 },
    { label: "February", value: 2 },
    { label: "March", value: 3 },
    { label: "April", value: 4 },
    { label: "May", value: 5 },
    { label: "June", value: 6 },
    { label: "July", value: 7 },
    { label: "August", value: 8 },
    { label: "September", value: 9 },
    { label: "October", value: 10 },
    { label: "November", value: 11 },
    { label: "December", value: 12 },
  ];

  const loadPaymentHistory = async () => {
    if (!navigateId) return;

    setLoading(true);

    try {
      const paymentRes = await fetchPaymentRequests();
      const requestPayRes = await fetchRequestPayment();

      const paymentRequests = paymentRes.data || [];
      const requestPayments = requestPayRes.data || [];

      let filteredRequests = paymentRequests;

      // vendor filter
      if (navigateType === "vendor") {
        filteredRequests = filteredRequests.filter(
          (item) => item.VendorName?.Id === navigateId,
        );
      }

      // freelancer filter
      if (navigateType === "freelancer") {
        filteredRequests = filteredRequests.filter(
          (item) => item.PaymentFor?.Id === navigateId,
        );
      }

      // parent records
      const parentPayments = requestPayments.filter((rp) =>
        filteredRequests.some((pr) => pr.Id === rp.RequestID),
      );

      const mergedCollection = parentPayments.flatMap((parentRec) => {
        const parentRequest = filteredRequests.find(
          (item) => item.Id === parentRec.RequestID,
        );

        if (!parentRequest) return [];

        // 🔑 child rows (these contain amount/account/date)
        const childPayments = requestPayments.filter(
          (rp) => Number(rp.ParentReqPayID) === Number(parentRec.Id),
        );

        return childPayments.map((child) => ({
          id: child.Id,

          requestId: parentRequest.RequestID,

          paymentTo:
            parentRequest.PaymentType === "Freelancer Payment"
              ? parentRequest.PaymentFor?.FreelancerName
              : parentRequest.VendorName?.VendorName,

          paymentType: parentRequest.PaymentType,

          finalApprovedAmount: parentRequest.FinalApprovedAmount,

          // child values
          amount: Number(child.Amount || 0),

          account: child.Account || "-",

          date: child.Date
            ? new Date(child.Date).toLocaleDateString("en-GB")
            : "-",

          paymentDate: child.Date || null,

          remarks: child.Remarks || "-",

          // parent values
          tds: Number(parentRec.TDS || 0),

          cgst: Number(parentRec.CGSTAmount || 0),

          sgst: Number(parentRec.SGST || 0),

          igst: Number(parentRec.IGSTAmount || 0),
        }));
      });

      setMergedData(mergedCollection);
    } catch (error) {
      console.error("Payment history load failed", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = useMemo(() => {
    const search = searchText.trim().toLowerCase();

    return mergedData.filter((row) => {
      const paymentDate = row.paymentDate ? new Date(row.paymentDate) : null;

      if (
        selectedMonth &&
        (!paymentDate ||
          Number.isNaN(paymentDate.getTime()) ||
          paymentDate.getMonth() + 1 !== selectedMonth)
      ) {
        return false;
      }

      if (
        selectedYear &&
        (!paymentDate ||
          Number.isNaN(paymentDate.getTime()) ||
          paymentDate.getFullYear() !== selectedYear)
      ) {
        return false;
      }

      if (!search) return true;

      const searchableValues = [
        row.requestId,
        row.paymentTo,
        row.paymentType,
        row.finalApprovedAmount,
        row.cgst,
        row.sgst,
        row.igst,
        row.tds,
        row.amount,
        row.account,
        row.date,
      ];

      return searchableValues.some((value) => {
        const text = String(value ?? "").toLowerCase();
        const formattedAmount =
          typeof value === "number" ? formatCurrency(value).toLowerCase() : "";
        return text.includes(search) || formattedAmount.includes(search);
      });
    });
  }, [mergedData, searchText, selectedMonth, selectedYear]);

  const yearOptions = [
    { label: "All Years", value: "" },
    ...Array.from(
      new Set(
        mergedData
          .map((row) => (row.paymentDate ? new Date(row.paymentDate) : null))
          .filter(
            (date): date is Date =>
              date !== null && !Number.isNaN(date.getTime()),
          )
          .map((date) => date.getFullYear()),
      ),
    )
      .sort((a, b) => b - a)
      .map((year) => ({ label: String(year), value: year })),
  ];

  const exportToExcel = () => {
    if (!filteredData.length) return;

    const exportData = filteredData.map((row) => ({
      "Request ID": row.requestId,
      "Payment To": row.paymentTo,
      "Payment Type": row.paymentType,
      "Invoice Amount": row.finalApprovedAmount,
      CGST: row.cgst,
      SGST: row.sgst,
      IGST: row.igst,
      TDS: row.tds,
      "Paid Amount": row.amount,
      Account: row.account,
      "Paid Date": row.date,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "PaymentHistory");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
    });

    FileSaver.saveAs(blob, "PaymentHistory.xlsx");
  };

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadPaymentHistory();
  }, [navigateType, navigateId]);

  const resetFilters = () => {
    setSelectedMonth(null);
    setSelectedYear(null);
    setSearchText("");
  };

  const renderAmountOrDash = (value: number | undefined | null) =>
    value ? formatCurrency(value) : "-";

  return (
    <div className={styles.container}>
      <section className={styles.paymentHeader}>
        <h1 className={styles.pageTitle}>Payment History</h1>
        <button
          type="button"
          className={styles.exportButton}
          onClick={exportToExcel}
        >
          <i className="fa-solid fa-file-excel" />
          <span>Export Excel</span>
        </button>
      </section>

      <section className={styles.paymentPanel}>
        <div className={styles.filterRow}>
          <button type="button" className={styles.backButton} onClick={onBack}>
            ← Back
          </button>
          <div className={styles.filterControls}>
            <InputField
              type="dropdown"
              id="monthFilter"
              value={selectedMonth}
              onChange={(e) =>
                setSelectedMonth(e.value ? Number(e.value) : null)
              }
              options={monthOptions}
              placeholder="All Months"
              className={styles.filterDropdownOptions}
            />

            <InputField
              type="dropdown"
              id="yearFilter"
              value={selectedYear}
              onChange={(e) =>
                setSelectedYear(e.value ? Number(e.value) : null)
              }
              options={yearOptions}
              placeholder="All Years"
              className={styles.filterDropdownOptions}
            />
            <div className={styles.searchBox}>
              <InputField
                type="input-text"
                id="paymentHistorySearch"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search payments"
                className={styles.searchInput}
              />
              <i className="pi pi-search" aria-hidden="true" />
            </div>
            <button
              type="button"
              className={styles.filterResetBtn}
              onClick={resetFilters}
            >
              Reset
            </button>
          </div>
        </div>

        <div className={styles.content}>
          {loading ? (
            <div className={styles.loaderWrapper}>
              <img
                src={loaderLogo}
                alt="Loading..."
                className={styles.loaderImage}
              />
            </div>
          ) : (
            <Table
              value={filteredData}
              dataKey={"id"}
              loading={loading}
              paginator
              rows={10}
              emptyMessage="No payment history found"
              columns={[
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
                    renderAmountOrDash(rowData.finalApprovedAmount),
                  style: { minWidth: "150px" },
                },
                {
                  header: "CGST",
                  body: (rowData) => renderAmountOrDash(rowData.cgst),
                  style: { minWidth: "115px" },
                },
                {
                  header: "SGST",
                  body: (rowData) => renderAmountOrDash(rowData.sgst),
                  style: { minWidth: "115px" },
                },
                {
                  header: "IGST",
                  body: (rowData) => renderAmountOrDash(rowData.igst),
                  style: { minWidth: "115px" },
                },
                {
                  header: "TDS",
                  body: (rowData) => renderAmountOrDash(rowData.tds),
                  style: { minWidth: "115px" },
                },
                {
                  header: "Paid Amount",
                  body: (rowData) =>
                    rowData.amount ? formatCurrency(rowData.amount) : "-",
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
              ]}
            />
          )}
        </div>
      </section>
    </div>
  );
}

export default PaymentHistoryForVendorOrFreelancerDashboard;
