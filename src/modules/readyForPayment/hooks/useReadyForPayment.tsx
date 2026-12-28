/* eslint-disable @typescript-eslint/no-floating-promises */
import { constants } from "../../../config/constants";
import { generateExcel } from "../../../shared/utils/generateExcel";
import {
  EMPTY_TOTALS,
  READY_FOR_PAYMENT_EXPORT_NAME,
} from "../entities/constants";
import { formatDate, isSelectedAll } from "../utils/readyForPaymentUtils";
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
  fetchVendors,
  fetchFreelancers,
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

  const [vendorData, setVendorData] = useState<any[]>([]);
  const [freelancerData, setFreelancerData] = useState<any[]>([]);
  const [hiddenRowIds, setHiddenRowIds] = useState<number[]>([]);

  useEffect(() => {
    const loadData = async () => {
      const vendors = await fetchVendors();
      const freelancers = await fetchFreelancers();

      setVendorData(vendors?.data || []);
      setFreelancerData(freelancers?.data || []);
    };

    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadData();
  }, []);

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

        // Remarks from Vendor / Freelancer
        let remarks = "";

        if (item.VendorName?.VendorName) {
          const vendor = vendorData.find(
            (v) => v.VendorName === item.VendorName?.VendorName,
          );

          remarks = vendor?.AdditionalDetails || "";
        } else if (item.PaymentFor?.FreelancerName) {
          const freelancer = freelancerData.find(
            (f) => f.FreelancerName === item.PaymentFor?.FreelancerName,
          );

          remarks = freelancer?.AdditionalDetails || "";
        }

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
          // Remarks
          matchesSearch(remarks, search) ||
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

  const exportToExcel = () => {
    const exportData = filteredData.map((row) => {
      const record = requestPaymentData.find((r) => r.RequestID === row.Id);

      const cgst = Number(record?.CGSTAmount || 0);
      const sgst = Number(record?.SGST || 0);
      const igst = Number(record?.IGSTAmount || 0);

      return {
        "Request Id": row.RequestID,
        Date: formatDate(row.Date),

        "Payment To":
          row.VendorName?.VendorName ||
          row.PaymentFor?.FreelancerName ||
          row.PersonName?.Title ||
          "-",

        Currency: row.PaymentCurrency?.Title || constants.DefaultCurrency.Title,

        "Taxable Amount":
          Number(row.FinalApprovedAmount || 0) - (cgst + sgst + igst),

        CGST: cgst,
        SGST: sgst,
        IGST: igst,

        "Total GST": cgst + sgst + igst,

        "Invoice Amount": row.FinalApprovedAmount,

        TDS: Number(record?.TDS || 0),

        "Advance Amount": requestPaymentData
          .filter((r) => r.ParentReqPayID === row.Id)
          .reduce((sum, r) => sum + Number(r.Amount || 0), 0),

        "Payable Amount": (() => {
          const curRecord = requestPaymentData.find(
            (item) => item.RequestID === row.Id && item.FinalAmount !== null,
          );

          if (!curRecord) return 0;

          const sumOfAmount = requestPaymentData
            .filter((item) => item.ParentReqPayID === curRecord.Id)
            .reduce((sum, item) => sum + Number(item.Amount || 0), 0);

          return Number(curRecord.FinalAmount || 0) - sumOfAmount;
        })(),

        Status: row.PaymentProcess,

        "Requested By": row.Author?.Title || "-",
        "Approved By": row.FinalApprovalBy?.Title,
      };
    });

    generateExcel(exportData, READY_FOR_PAYMENT_EXPORT_NAME);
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
    vendorData,
    freelancerData,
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
    vendorData,
    freelancerData,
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
