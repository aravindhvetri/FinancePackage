/* eslint-disable @typescript-eslint/no-floating-promises */
import { constants } from "../../../config/constants";
import {
  generateExcel,
  IExcelColumn,
} from "../../../shared/utils/generateExcel";
import {
  EMPTY_TOTALS,
  READY_FOR_PAYMENT_EXPORT_NAME,
} from "../entities/constants";
import {
  formatDate,
  getPaymentStatus,
  getPaymentTo,
  isSelectedAll,
} from "../utils/readyForPaymentUtils";
import { ICurrencyTotals, IReadyForPaymentProps } from "../entities/types";
import { useState, useEffect } from "react";
import {
  setSearch as setSearchFilter,
  setCategory as setCategoryFilter,
  resetReadyForPaymentFilters,
} from "../../../redux/features/ReadyForPaymentFilterSlice";
import { useFilterSetter, useModuleFilters } from "../../../shared/hooks/useModuleFilters";
import {
  IPaymentRequestData,
  IRequestPaymentData,
  IAccountCategoryData,
} from "../../../types/Types";
import {
  fetchPaymentRequests,
  fetchRequestPayment,
  completeBulkPayment,
  fetchAccountChoices,
  markRequestCompleted,
} from "../services/ReadyForPaymentServices";
import {
  formatCurrency,
  getCurrencySymbol,
  normalizeAmountSearch,
} from "../../../shared/utils/CommonUtils";
import { useToastNotifier } from "../../../context/ToastContext";

// Data and state layer for ReadyForPayment.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useReadyForPayment = (_props: IReadyForPaymentProps) => {
  const toast = useToastNotifier();

  const [readyForPaymentData, setReadyForPaymentData] = useState<
    IPaymentRequestData[]
  >([]);

  const [readyForPaymentDataLoading, setReadyForPaymentDataLoading] =
    useState<boolean>(false);

  const [showProceedPopup, setShowProceedPopup] = useState(false);
  const [paymentDate, setPaymentDate] = useState<Date | null>(null);
  const [reference, setReference] = useState("");
  const [remarks, setRemarks] = useState("");
  const [accounts, setAccounts] = useState<IAccountCategoryData[]>([]);

  const [selectedAccount, setSelectedAccount] =
    useState<IAccountCategoryData | null>(null);

  const filters = useModuleFilters(
    (state) => state.ReadyForPaymentFilter,
    resetReadyForPaymentFilters,
  );

  const selectedCategoryFilter = filters.category;
  const setSelectedCategoryFilter = useFilterSetter(setCategoryFilter);
  const searchText = filters.search;
  const setSearchText = useFilterSetter(setSearchFilter);
  const [filteredData, setFilteredData] = useState<IPaymentRequestData[]>([]);

  const [requestPaymentData, setRequestPaymentData] = useState<
    IRequestPaymentData[]
  >([]);

  const [hiddenRowIds, setHiddenRowIds] = useState<number[]>([]);

  useEffect(() => {
    const loadAccountCategories = async () => {
      const { data, error } = await fetchAccountChoices();
      if (data) {
        setAccounts(data);
      } else {
        toast.error("Failed to load roles");
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadAccountCategories();
  }, []);

  const fetchReadyForPaymentDetails = async () => {
    setReadyForPaymentDataLoading(true);
    try {
      const requestPaymentResponse = await fetchRequestPayment();
      const requestPaymentData = requestPaymentResponse.data || [];

      setRequestPaymentData(requestPaymentData);

      const requestIds = requestPaymentData.map((item) => item.RequestID);

      const paymentRequestResponse = await fetchPaymentRequests();
      const paymentRequestData = paymentRequestResponse.data || [];

      const filtered = paymentRequestData
        .filter(
          (item) =>
            requestIds.includes(item.Id) &&
            item.PaymentProcess === constants.PaymentProcess.Inprogress,
        )
        .map((item) => ({ ...item, selected: false }));

      setReadyForPaymentData(filtered);
    } catch (error) {
      console.error("Error fetchReadyForPaymentDetails:", error);
    } finally {
      setReadyForPaymentDataLoading(false);
    }
  };

  const onRowSelect = (row: IPaymentRequestData) => {
    setFilteredData((prev) =>
      prev.map((data) =>
        Number(data.Id) === Number(row.Id)
          ? { ...data, selected: !data.selected }
          : data,
      ),
    );
  };

  const hideRow = (id: number) => {
    setHiddenRowIds((prev) => [...prev, id]);
  };

  const refreshTable = async () => {
    setHiddenRowIds([]);
    setSearchText("");
    setSelectedCategoryFilter("All");
    setReadyForPaymentData((prevData) =>
      prevData.map((row) => ({
        ...row,
        selected: false,
      })),
    );

    setFilteredData((prevData) =>
      prevData.map((row) => ({
        ...row,
        selected: false,
      })),
    );
    await fetchReadyForPaymentDetails();
  };



  const handleSelectAll = () => {
    if (isSelectedAll(filteredData)) {
      setFilteredData((data) => {
        return data.map((d) => {
          return {
            ...d,
            selected: false,
          };
        });
      });
    } else {
      setFilteredData((data) => {
        return data.map((d) => {
          return {
            ...d,
            selected: true,
          };
        });
      });
    }
  };

  const showProceed = filteredData.some((data) => data.selected);

  const closeProceedPopup = () => {
    setShowProceedPopup(false);
    setPaymentDate(null);
    setSelectedAccount(null);
    setReference("");
    setRemarks("");
  };

  const onConfirmPayment = async () => {
    if (!paymentDate) {
      toast.error("Please select date");
      return;
    }
    if (!selectedAccount) {
      toast.error("Please select account");
      return;
    }

    const year = paymentDate.getFullYear();
    const month = String(paymentDate.getMonth() + 1).padStart(2, "0");
    const day = String(paymentDate.getDate()).padStart(2, "0");
    const formattedDate = `${year}-${month}-${day}T00:00:00`;

    try {
      //  Get all payment records (like colRequestPaymentDetails)
      const requestPaymentResponse = await fetchRequestPayment();
      const requestPaymentData = requestPaymentResponse.data || [];

      for (const data of filteredData.filter((data) => data.selected)) {
        const id = data.Id;
        const row = readyForPaymentData.find((r) => r.Id === id);
        if (!row) continue;

        // Find the finance payment record for this request.
        const curRecord = requestPaymentData.find(
          (item) =>
            item.RequestID === row.Id &&
            !item.ParentReqPayID &&
            item.FinalAmount !== null &&
            item.FinalAmount !== undefined,
        );

        if (!curRecord) continue;

        // Sum payments already linked to the finance payment record.
        const sumOfAmount = requestPaymentData
          .filter((p) => p.ParentReqPayID === curRecord.Id)
          .reduce((sum, p) => sum + Number(p.Amount || 0), 0);

        const remainingAmount =
          Number(curRecord.FinalAmount || 0) - sumOfAmount;

        if (remainingAmount <= 0) {
          toast.warning(`Request ${row.RequestID} already fully paid`);
          continue;
        }

        const payload = {
          //Date: paymentDate,
          Date: formattedDate,
          Amount: remainingAmount,
          Reference: reference,
          Remarks: remarks,
          ParentReqPayID: curRecord.Id,
          //Account: selectedAccount,
          Account: selectedAccount?.name,
        };

        //  Create payment entry
        await completeBulkPayment(payload);

        //  Update payment request status
        await markRequestCompleted(row.Id, {
          PaymentProcess: constants.PaymentProcess.Completed,
          PaymentCompletedDate: new Date(),
          PaymentCompletedMonth: new Date().getMonth() + 1,
          PaymentCompletedYear: new Date().getFullYear(),
        });
      }

      toast.success("Payment completed successfully");

      setShowProceedPopup(false);
      setPaymentDate(null);
      setSelectedAccount(null);
      //setAccount(null);
      setReference("");
      setRemarks("");

      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      fetchReadyForPaymentDetails();
    } catch (err) {
      console.error(err);
      toast.error("Failed to complete payment");
    }
  };

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    fetchReadyForPaymentDetails();
  }, []);



  const categoryOptions = Array.from(
    new Set(readyForPaymentData.map((item) => item.PaymentType)),
  );

  function applyFilters(data: IPaymentRequestData[]): IPaymentRequestData[] {
    let filtered = data;

    // Normalize values for searching
    const currencies = Array.from(
      new Set(data.map((item) => item.PaymentCurrency)),
    );
    const normalize = (value: any) => normalizeAmountSearch(value, currencies);

    // Check normal and currency-formatted values
    const matchesSearch = (value: any, search: string): boolean => {
      if (value === null || value === undefined) return false;

      const normalizedValue = normalize(value);

      if (normalizedValue.includes(search)) {
        return true;
      }

      if (
        typeof value === "number" ||
        (typeof value === "string" &&
          value.trim() !== "" &&
          !isNaN(Number(value)))
      ) {
        return normalize(formatCurrency(Number(value))).includes(search);
      }

      return false;
    };

    // 1. Category filter
    if (selectedCategoryFilter !== "All") {
      filtered = filtered.filter(
        (item) => item.PaymentType === selectedCategoryFilter,
      );
    }

    // 2. Search filter
    if (searchText.trim()) {
      const search = normalize(searchText);

      filtered = filtered.filter((item) => {
        // Find parent finance record for this request
        const curRecord = requestPaymentData.find(
          (payment) =>
            String(payment.RequestID) === String(item.Id) &&
            !payment.ParentReqPayID &&
            payment.FinalAmount !== null &&
            payment.FinalAmount !== undefined,
        );

        // Find child payment records
        const childPayments = requestPaymentData.filter(
          (payment) => payment.ParentReqPayID === curRecord?.Id,
        );

        // Calculate Advance Amount
        const advanceAmount = childPayments.reduce(
          (sum, payment) => sum + Number(payment.Amount || 0),
          0,
        );

        // Calculate Payable Amount
        const payableAmount =
          Number(curRecord?.FinalAmount || 0) - advanceAmount;

        // Calculate GST
        const cgst = Number(curRecord?.CGSTAmount || 0);
        const igst = Number(curRecord?.IGSTAmount || 0);
        const sgst = Number(curRecord?.SGST || 0);

        const totalGST = cgst + igst + sgst;

        // Calculate Taxable Amount
        const taxableAmount =
          totalGST > 0
            ? Number(item.FinalApprovedAmount || 0) - totalGST
            : Number(item.FinalApprovedAmount || 0);

        // Invoice Amount
        const invoiceAmount = Number(item.FinalApprovedAmount || 0);

        // TDS
        const tds = Number(curRecord?.TDS || 0);

        // Payment To
        const paymentTo =
          item.VendorName?.VendorName ||
          item.PaymentFor?.FreelancerName ||
          item.PersonName?.Title ||
          "";

        return (
          // Payment Request Details
          matchesSearch(item.RequestID, search) ||
          matchesSearch(item.Date, search) ||
          matchesSearch(paymentTo, search) ||
          matchesSearch(item.PaymentType, search) ||
          matchesSearch(item.Author?.Title, search) ||
          matchesSearch(item.FinalApprovalBy?.Title, search) ||
          // Invoice and Taxable Amount
          matchesSearch(invoiceAmount, search) ||
          matchesSearch(taxableAmount, search) ||
          // GST and TDS
          matchesSearch(cgst, search) ||
          matchesSearch(igst, search) ||
          matchesSearch(sgst, search) ||
          matchesSearch(tds, search) ||
          // Advance and Payable Amount
          matchesSearch(advanceAmount, search) ||
          matchesSearch(payableAmount, search) ||
          // Additional Finance Details
          matchesSearch(curRecord?.InvoiceNumber, search) ||
          matchesSearch(curRecord?.Reference, search) ||
          matchesSearch(curRecord?.Remarks, search) ||
          matchesSearch(curRecord?.Account, search)
        );
      });
    }

    return filtered;
  }

  // Same columns, order and values as the table, plus a few finance details.
  const exportToExcel = (): void => {
    const exportData = filteredData.map((row) => {
      const record = requestPaymentData.find((r) => r.RequestID === row.Id);
      const parent = requestPaymentData.find(
        (r) =>
          r.RequestID === row.Id &&
          r.FinalAmount !== null &&
          r.FinalAmount !== undefined,
      );
      const advance = parent
        ? requestPaymentData
            .filter((r) => r.ParentReqPayID === parent.Id)
            .reduce((sum, r) => sum + Number(r.Amount || 0), 0)
        : 0;
      const cgst = Number(record?.CGSTAmount || 0);
      const igst = Number(record?.IGSTAmount || 0);
      const sgst = Number(record?.SGST || 0);
      const totalGst = cgst + igst + sgst;
      const invoice = Number(row.FinalApprovedAmount || 0);

      return {
        row,
        cgst,
        igst,
        sgst,
        totalGst,
        invoice,
        taxable: invoice - totalGst,
        tds: Number(record?.TDS || 0),
        advance,
        payable: parent ? Number(parent.FinalAmount || 0) - advance : 0,
      };
    });
    type ExportRow = (typeof exportData)[number];
    const amount = (
      header: string,
      value: (item: ExportRow) => number,
    ): IExcelColumn<ExportRow> => ({
      header,
      value,
      type: "amount",
      hasTotal: true,
    });

    generateExcel<ExportRow>({
      fileName: READY_FOR_PAYMENT_EXPORT_NAME,
      title: "Ready For Payment",
      rows: exportData,
      getSymbol: ({ row }) => getCurrencySymbol(row.PaymentCurrency),
      columns: [
        { header: "Request Id", value: ({ row }) => row.RequestID },
        { header: "Date", value: ({ row }) => formatDate(row.Date), type: "date" },
        { header: "Payment To", value: ({ row }) => getPaymentTo(row) },
        {
          header: "Currency",
          value: ({ row }) =>
            row.PaymentCurrency?.Title || constants.DefaultCurrency.Title,
        },
        amount("Taxable Amount", (item) => item.taxable),
        amount("CGST", (item) => item.cgst),
        amount("IGST", (item) => item.igst),
        amount("SGST", (item) => item.sgst),
        amount("Total GST", (item) => item.totalGst),
        amount("Invoice Amount", (item) => item.invoice),
        amount("TDS", (item) => item.tds),
        amount("Advance Amount", (item) => item.advance),
        amount("Payable Amount", (item) => item.payable),
        {
          header: "Status",
          value: ({ row }) => getPaymentStatus(row, requestPaymentData),
        },
        {
          header: "Requested By",
          value: ({ row }) => row.Author?.Title || row.PersonName?.Title || "-",
        },
        {
          header: "Approved By",
          value: ({ row }) => row.FinalApprovalBy?.Title || "-",
        },
      ],
    }).catch((error) => {
      console.error("Excel export failed:", error);
      toast.error("Failed to export Excel");
    });
  };

  // Paste this instead
  useEffect(() => {
    setFilteredData((prev) => {
      // const filtered = applyFilters(readyForPaymentData);
      const visibleData = readyForPaymentData.filter(
        (item) => !hiddenRowIds.includes(item.Id),
      );

      const filtered = applyFilters(visibleData);
      return filtered.map((item) => {
        const existing = prev.find((p) => Number(p.Id) === Number(item.Id));
        return existing
          ? { ...item, selected: existing.selected ?? false }
          : { ...item, selected: false };
      });
    });
  }, [
    readyForPaymentData,
    hiddenRowIds,
    selectedCategoryFilter,
    searchText,
    requestPaymentData,
  ]);

  const totalsByCurrency = filteredData.reduce<ICurrencyTotals[]>(
    (groups, row) => {
      const symbol = getCurrencySymbol(row.PaymentCurrency);
      let acc = groups.find((group) => group.symbol === symbol);
      if (!acc) {
        acc = { ...EMPTY_TOTALS, symbol, currency: row.PaymentCurrency };
        groups.push(acc);
      }
      const record = requestPaymentData.find(
        (item) => item.RequestID === row.Id,
      );

      const cgst = Number(record?.CGSTAmount || 0);
      const sgst = Number(record?.SGST || 0);
      const igst = Number(record?.IGSTAmount || 0);
      const tds = Number(record?.TDS || 0);

      const totalGST = cgst + sgst + igst;

      // taxable amount
      const taxableAmount = Number(row.FinalApprovedAmount || 0) - totalGST;

      // payable amount logic (same as PowerApps logic)
      const curRecord = requestPaymentData.find(
        (item) => item.RequestID === row.Id && item.FinalAmount !== null,
      );

      let payableAmount = 0;
      let advanceAmount = 0;

      if (curRecord) {
        advanceAmount = requestPaymentData
          .filter((item) => item.ParentReqPayID === curRecord.Id)
          .reduce((sum, item) => sum + Number(item.Amount || 0), 0);

        payableAmount = Number(curRecord.FinalAmount || 0) - advanceAmount;
      }

      acc.taxable += taxableAmount;
      acc.invoice += Number(row.FinalApprovedAmount || 0);
      acc.gst += totalGST;
      acc.tds += tds;
      acc.advance += advanceAmount;
      acc.payable += payableAmount;

      return groups;
    },
    [],
  );

  // Formats a summary total separately for each currency.
  const formatTotal = (key: keyof typeof EMPTY_TOTALS): string =>
    totalsByCurrency.length
      ? totalsByCurrency
          .map((group) => formatCurrency(group[key], group.currency))
          .join(" + ")
      : formatCurrency(0);

  console.log("filteredData", filteredData);

  return {
    readyForPaymentDataLoading,
    showProceedPopup,
    setShowProceedPopup,
    paymentDate,
    setPaymentDate,
    reference,
    setReference,
    remarks,
    setRemarks,
    accounts,
    selectedAccount,
    setSelectedAccount,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    searchText,
    setSearchText,
    filteredData,
    requestPaymentData,
    onRowSelect,
    hideRow,
    refreshTable,
    isSelectedAll,
    handleSelectAll,
    showProceed,
    closeProceedPopup,
    onConfirmPayment,
    formatDate,
    categoryOptions,
    exportToExcel,
    formatTotal,
  };
};

export default useReadyForPayment;
