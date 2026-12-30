/* eslint-disable @typescript-eslint/no-floating-promises */
import {
  generateExcel,
  IExcelColumn,
} from "../../../shared/utils/generateExcel";
import { useToastNotifier } from "../../../context/ToastContext";
import { PAYEE_PAYMENT_HISTORY_EXPORT_NAME, PAYEE_MONTH_OPTIONS } from "../entities/constants";
import { renderAmountOrDash } from "../utils/paymentHistoryUtils";
import { IPayeePaymentHistoryProps } from "../entities/types";
import {
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  setSearch as setSearchFilter,
  setMonth as setMonthFilter,
  setYear as setYearFilter,
  resetPayeePaymentHistoryFilters,
} from "../../../redux/features/PayeePaymentHistoryFilterSlice";
import { useFilterSetter, useModuleFilters } from "../../../shared/hooks/useModuleFilters";
import { useNavigate, useParams } from "react-router-dom";
import { ICommonPageProps, PayeeType } from "../../../types/Types";
import { fetchPaymentRequests, fetchRequestPayment } from "../services/PaymentHistoryServices";
import {
  formatCurrency,
  getCurrencySymbol,
} from "../../../shared/utils/CommonUtils";
import { constants } from "../../../config/constants";

// Data and state layer for PayeePaymentHistory.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const usePayeePaymentHistory = ({ navigateType, backPath }: IPayeePaymentHistoryProps) => {
  const toast = useToastNotifier();
  const { id } = useParams();
  const navigate = useNavigate();
  const navigateId = id ? Number(id) : null;
  const onBack = (): void => navigate(backPath);
  const [mergedData, setMergedData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const filters = useModuleFilters(
    (state) => state.PayeePaymentHistoryFilter,
    resetPayeePaymentHistoryFilters,
  );

  const selectedMonth = filters.month;
  const setSelectedMonth = useFilterSetter(setMonthFilter);
  const selectedYear = filters.year;
  const setSelectedYear = useFilterSetter(setYearFilter);
  const searchText = filters.search;
  const setSearchText = useFilterSetter(setSearchFilter);
  const monthOptions = PAYEE_MONTH_OPTIONS;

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
          PaymentCurrency: parentRequest.PaymentCurrency,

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
          typeof value === "number"
            ? formatCurrency(value, row.PaymentCurrency).toLowerCase()
            : "";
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

  // Same columns as the table, plus the currency.
  const exportToExcel = (): void => {
    if (!filteredData.length) return;

    type ExportRow = (typeof filteredData)[number];
    const amount = (
      header: string,
      key: string,
    ): IExcelColumn<ExportRow> => ({
      header,
      value: (row) => row[key] || "-",
      type: "amount",
    });
    const monthName = constants.MonthOptions.find(
      (month) => month.value === selectedMonth,
    )?.label;

    generateExcel<ExportRow>({
      fileName: PAYEE_PAYMENT_HISTORY_EXPORT_NAME,
      title: "Payee Payment History",
      subtitle:
        [monthName, selectedYear].filter(Boolean).join(" ") || "All payments",
      rows: filteredData,
      getSymbol: (row) => getCurrencySymbol(row.PaymentCurrency),
      columns: [
        { header: "Request ID", value: (row) => row.requestId },
        { header: "Payment To", value: (row) => row.paymentTo || "-" },
        { header: "Payment Type", value: (row) => row.paymentType },
        {
          header: "Currency",
          value: (row) =>
            row.PaymentCurrency?.Title || constants.DefaultCurrency.Title,
        },
        // Request amounts repeat on each of its payments, so only the paid
        // amount is totalled.
        amount("Invoice Amount", "finalApprovedAmount"),
        amount("CGST", "cgst"),
        amount("SGST", "sgst"),
        amount("IGST", "igst"),
        amount("TDS", "tds"),
        { ...amount("Paid Amount", "amount"), hasTotal: true },
        { header: "Account", value: (row) => row.account },
        { header: "Paid Date", value: (row) => row.date, type: "date" },
      ],
    }).catch((error) => {
      console.error("Excel export failed:", error);
      toast.error("Failed to export Excel");
    });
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



  return {
    onBack,
    loading,
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    searchText,
    setSearchText,
    monthOptions,
    filteredData,
    yearOptions,
    exportToExcel,
    resetFilters,
    renderAmountOrDash,
  };
};

export default usePayeePaymentHistory;
