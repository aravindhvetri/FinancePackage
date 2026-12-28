/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import { constants } from "../../../config/constants";
import { getDueStatus } from "../utils/dashboardUtils";
import {
  useState,
  useEffect,
  useCallback,
} from "react";
import {
  IPaymentRequestData,
  IRequestPaymentData,
  IStatusData,
  IPaymentTypeData,
  ICommonPageProps,
} from "../../../types/Types";
import {
  setSearch as setSearchFilter,
  setStatus as setStatusFilter,
  setPaymentType as setPaymentTypeFilter,
  setRequestedBy as setRequestedByFilter,
  setShowFlaggedOnly as setShowFlaggedOnlyFilter,
  resetDashboardFilters as resetDashboardFilterState,
} from "../../../redux/features/DashboardFilterSlice";
import { useFilterSetter, useModuleFilters } from "../../../shared/hooks/useModuleFilters";
import { getCurrencySymbol } from "../../../shared/utils/CommonUtils";
import {
  fetchPaymentRequests,
  fetchRequestPayment,
  fetchStatus,
  fetchPaymentType,
  updateRequest,
  getManagerGroupMembers,
} from "../services/DashboardServices";
import { useToastNotifier } from "../../../context/ToastContext";

// Data and state layer for Dashboard.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useDashboard = ({ context }: ICommonPageProps) => {
  const toast = useToastNotifier();

  const filters = useModuleFilters(
    (state) => state.DashboardFilter,
    resetDashboardFilterState,
  );

  const selecteStatus = filters.status;
  const selectePaymentType = filters.paymentType;
  const selectedRequestedBy = filters.requestedBy;
  const searchText = filters.search;
  const showFlaggedOnly = filters.showFlaggedOnly;
  const setSelectedStatus = useFilterSetter(setStatusFilter);
  const setSelectedPaymentType = useFilterSetter(setPaymentTypeFilter);
  const setSelectedRequestedBy = useFilterSetter(setRequestedByFilter);
  const setSearchText = useFilterSetter(setSearchFilter);
  const setShowFlaggedOnly = useFilterSetter(setShowFlaggedOnlyFilter);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [checked, setChecked] = useState(false);

  const [allPaymentRequests, setAllPaymentRequests] = useState<
    IPaymentRequestData[]
  >([]);

  console.log("all payment request data in dashboard: ", allPaymentRequests);

  const [paymentRequestDataLoading, setPaymentRequestDataLoading] =
    useState<boolean>(false);

  const [filteredPaymentRequests, setFilteredPaymentRequests] = useState<
    IPaymentRequestData[]
  >([]);

  const [allRequestPayments, setAllRequestPayments] = useState<
    IRequestPaymentData[]
  >([]);

  //const [showAddRequest, setShowAddRequest] =useState<boolean>(false);
  const [showSideModal, setShowSideModal] = useState(false);
  const [modalType, setModalType] = useState<"ADD" | "EDIT" | null>(null);
  const [editMode, setEditMode] = useState<"PROCEED" | "VIEW">("VIEW");

  const [selectedRow, setSelectedRow] = useState<IPaymentRequestData | null>(
    null,
  );

  const [activeEditTab, setActiveEditTab] = useState(0);
  const [status, setStatus] = useState<IStatusData[]>([]);
  const [paymentType, setpaymentType] = useState<IPaymentTypeData[]>([]);
  const [managerEmails, setManagerEmails] = useState<string[]>([]);

  const [requestedByOptions, setRequestedByOptions] = useState<
    { Value: string; Mail: string }[]
  >([]);

  useEffect(() => {
    const loadManagers = async () => {
      try {
        const members = await getManagerGroupMembers();

        const emails = members
          .map(
            (member: any) =>
              member.mail?.toLowerCase() ||
              member.userPrincipalName?.toLowerCase(),
          )
          .filter(Boolean);
        console.log("Manager emails: ", emails);
        setManagerEmails(emails);
      } catch (error) {
        console.error("Error fetching manager group members", error);
      }
    };

    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadManagers();
  }, []);

  useEffect(() => {
    if (!allPaymentRequests.length) return;

    const filtered = allPaymentRequests
      .filter(
        (item) =>
          item.ApproverStatus === true &&
          !managerEmails.includes(item.PersonName?.EMail?.toLowerCase()),
      )
      .map((rec) => ({
        Value: rec.PersonName?.Title,
        Mail: rec.PersonName?.EMail,
      }));

    // remove duplicates
    const unique = Array.from(
      new Map(filtered.map((item) => [item.Mail, item])).values(),
    );

    setRequestedByOptions(unique);
  }, [allPaymentRequests, managerEmails]);

  useEffect(() => {
    const loadStatus = async () => {
      const { data, error } = await fetchStatus();
      if (data) {
        setStatus(data);
      } else {
        console.log("Failed to load status", error);
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadStatus();
  }, []);

  useEffect(() => {
    const loadPaymentType = async () => {
      const { data, error } = await fetchPaymentType();
      if (data) {
        setpaymentType(data);
      } else {
        console.log("Failed to load status");
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadPaymentType();
  }, []);



  function applyFilters(
    data: IPaymentRequestData[],
    tabIndex: number,
  ): IPaymentRequestData[] {
    let filtered = data;

    switch (tabIndex) {
      case 0:
        filtered = data.filter(
          (item) =>
            item.CEOStatus === true &&
            (item.IsScheduled === false || item.IsScheduled === null),
        );
        break;

      case 1:
        filtered = data.filter(
          (item) =>
            item.CEOStatus === true &&
            item.IsScheduled === true &&
            item.FinanceTeamAction === constants.FinanceTeamAction.SchedulePayment,
        );
        break;

      case 3:
        filtered = data.filter((item) => item.CEOStatus !== true);
        break;

      case 4:
        filtered = data.filter(
          (item) =>
            item.PersonName?.EMail?.toLowerCase() ===
            context.pageContext.user.email.toLowerCase(),
        );
        break;

      default:
        filtered = data;
    }

    if (showFlaggedOnly) {
      filtered = filtered.filter((item) => item.MarkedAsReview === true);
    }

    // Status filter
    if (selecteStatus && selecteStatus.code !== "All") {
      filtered = filtered.filter(
        (item) => item.PaymentProcess === selecteStatus?.name,
      );
    }

    //PaymentType filter
    if (selectePaymentType && selectePaymentType.code !== "All") {
      filtered = filtered.filter(
        (item) => item.PaymentType === selectePaymentType?.name,
      );
    }

    //RequestedBy filter
    if (selectedRequestedBy && selectedRequestedBy !== "All") {
      filtered = filtered.filter(
        (item) => item.PersonName?.EMail === selectedRequestedBy,
      );
    }

    // if (selectedInvoice === "With invoices") {
    //   filtered = filtered.filter((item) => item.InvoiceSubmitted === true);
    // }

    // if (selectedInvoice === "Without invoices") {
    //   filtered = filtered.filter((item) => item.InvoiceSubmitted === false);
    // }

    if (searchText) {
      const search = searchText.toLowerCase();

      filtered = filtered.filter((item) => {
        const date = item.Date
          ? new Date(item.Date).toLocaleDateString("en-GB")
          : "";
        const dueStatus =
          tabIndex === 1 ? getDueStatus(item.PaymentScheduledDate) : "";

        return (
          item.Amount?.toString().toLowerCase().includes(search) ||
          item.RequestID?.toString().includes(search) ||
          item.PersonName?.Title?.toLowerCase().includes(search) ||
          date.toLowerCase().includes(search) ||
          item.FinalApprovedAmount?.toString().toLowerCase().includes(search) ||
          item.VendorName?.VendorName?.toLowerCase().includes(search) ||
          item.PaymentFor?.FreelancerName?.toLowerCase().includes(search) ||
          item.PaymentType?.toLowerCase().includes(search) ||
          item.TypeOfService?.toLowerCase().includes(search) ||
          dueStatus.toLowerCase().includes(search) ||
          item.RequestForsubCategory?.Subcategory?.toLowerCase().includes(
            search,
          )
        );
      });
    }

    return filtered;
  }

  const fetchPaymentRequestData = async () => {
    setPaymentRequestDataLoading(true);
    try {
      const { data } = await fetchPaymentRequests();

      if (data) {
        setAllPaymentRequests(data);
        return data;
      }
    } catch (error) {
      console.error("Error fetching payment requests:", error);
    } finally {
      setPaymentRequestDataLoading(false);
    }
  };

  const toggleReviewFlag = async (rowData: IPaymentRequestData) => {
    const isMarked = !rowData.MarkedAsReview;
    try {
      //setPaymentRequestDataLoading(true);
      await updateRequest(rowData.Id, {
        MarkedAsReview: isMarked,
      });
      // Update the row locally instead of reloading the table.
      setAllPaymentRequests((requests) =>
        requests.map((request) =>
          request.Id === rowData.Id
            ? { ...request, MarkedAsReview: isMarked }
            : request,
        ),
      );
      toast.success(
        isMarked
          ? "Flag is marked successfully"
          : "Flag is unmarked successfully",
      );
      //await fetchPaymentRequestData(); // refresh data
    } catch (error) {
      console.error("Error updating flag", error);
    }
    //  finally {
    //   setPaymentRequestDataLoading(false);
    // }
  };

  const completedDashboardData = React.useMemo(() => {
    const completedPayments = allPaymentRequests.filter(
      (item) =>
        item.PaymentProcess === constants.PaymentProcess.Completed &&
        (!selectePaymentType ||
          selectePaymentType.code === "All" ||
          item.PaymentType === selectePaymentType.name) &&
        (!selectedRequestedBy ||
          selectedRequestedBy === "All" ||
          item.PersonName?.EMail === selectedRequestedBy),
    );

    const mappedPayments = completedPayments.map((rec) => {
      const relatedPayments = allRequestPayments.filter(
        (item) => item.RequestID === rec.Id,
      );

      const sum = (field: keyof IRequestPaymentData) =>
        relatedPayments.reduce(
          (acc, curr) => acc + Number(curr[field] || 0),
          0,
        );

      const cgst = sum("CGSTAmount");
      const sgst = sum("SGST");
      const igst = sum("IGSTAmount");

      let gstAmount: string | number = 0;

      const symbol = getCurrencySymbol(rec.PaymentCurrency);
      if (cgst > 0) {
        gstAmount = `CGST : ${symbol} ${cgst} ; SGST : ${symbol} ${sgst}`;
      } else if (igst > 0) {
        gstAmount = `IGST : ${symbol} ${igst}`;
      }

      return {
        ID: rec.Id,
        PaymentCurrency: rec.PaymentCurrency,
        RequestID: rec.RequestID,
        ReqAmount: rec.Amount,
        RequestBy: rec.PersonName?.Title,
        PersonName: rec.PersonName,
        RequestFor: rec.PaymentType,
        FreelancerName: rec.PaymentFor?.FreelancerName,
        VendorName: rec.VendorName?.VendorName,
        licenceFor: rec.LisenceFor,
        Others: rec.Others,
        CerticationName: rec.CertificationName,

        TDS: sum("TDS"),
        OtherDeduction: sum("OtherDeductions"),
        GSDAmount: gstAmount,
        FinalAmount: sum("FinalAmount"),
      };
    });

    const search = searchText.trim().toLowerCase();
    if (!search) return mappedPayments;

    return mappedPayments.filter((item) =>
      [
        item.RequestID,
        item.RequestBy,
        item.RequestFor,
        item.FreelancerName,
        item.VendorName,
        item.licenceFor,
        item.Others,
        item.CerticationName,
        item.ReqAmount,
        item.TDS,
        item.OtherDeduction,
        item.GSDAmount,
        item.FinalAmount,
      ].some((value) => value?.toString().toLowerCase().includes(search)),
    );
  }, [
    allPaymentRequests,
    allRequestPayments,
    searchText,
    selectePaymentType,
    selectedRequestedBy,
  ]);

  const fetchRequestPaymentData = async () => {
    setPaymentRequestDataLoading(true);
    try {
      const { data } = await fetchRequestPayment();

      if (data) {
        setAllRequestPayments(data);
      }
    } catch (error) {
      console.error("Error fetching payment requests:", error);
    } finally {
      setPaymentRequestDataLoading(false);
    }
  };

  const refreshRequestInfoData = async () => {
    const [requests] = await Promise.all([
      fetchPaymentRequestData(),
      fetchRequestPaymentData(),
    ]);

    if (requests) {
      setSelectedRow((currentRow) =>
        currentRow
          ? (requests.find((request) => request.Id === currentRow.Id) ??
            currentRow)
          : currentRow,
      );
    }
  };

  useEffect(() => {
    const loadDashboardData = async () => {
      setPaymentRequestDataLoading(true);

      await Promise.all([fetchPaymentRequestData(), fetchRequestPaymentData()]);

      setPaymentRequestDataLoading(false);
    };

    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadDashboardData();
  }, []);

  useEffect(() => {
    const filtered = applyFilters(allPaymentRequests, activeTab);
    setFilteredPaymentRequests(filtered);
  }, [
    activeTab,
    allPaymentRequests,
    selecteStatus,
    selectePaymentType,
    selectedRequestedBy,
    // selectedInvoice,
    searchText,
    showFlaggedOnly,
  ]);

  console.log("filteredPaymentRequests:", filteredPaymentRequests);

  const onAddNewRequestClick = useCallback(() => {
    setModalType("ADD");
    setSelectedRow(null);
    setShowSideModal(true);
  }, []);

  const onEditRequestClick = (rowData: IPaymentRequestData) => {
    setEditMode("VIEW");
    setModalType("EDIT");
    setSelectedRow(rowData);
    setShowSideModal(true);
  };

  const onProceedClick = (rowData: IPaymentRequestData) => {
    setEditMode("PROCEED"); // proceed icon
    setModalType("EDIT");
    setSelectedRow(rowData);
    setShowSideModal(true);
  };

  const onCloneRequestClick = (rowData: IPaymentRequestData) => {
    setModalType("ADD");
    setSelectedRow(rowData); // 👈 important
    setShowSideModal(true);
  };

  function getStatusDetails(rowData: IPaymentRequestData) {
    const paymentProcess = rowData.PaymentProcess;
    const financeAction = rowData.FinanceTeamAction;

    const hasRequest = allRequestPayments.some(
      (item) => item.RequestID === rowData.Id,
    );

    const relatedRequest = allRequestPayments.find(
      (item) => item.RequestID === rowData.Id,
    );

    const hasParent =
      relatedRequest &&
      allRequestPayments.some(
        (item) => item.ParentReqPayID === relatedRequest.Id,
      );

    if (paymentProcess === constants.PaymentProcess.Inprogress && financeAction === constants.FinanceTeamAction.OnHold) {
      return { text: "On Hold", color: "#d4ac0d", bgColor: "#fff3b0" };
    }

    if (
      paymentProcess === constants.PaymentProcess.Inprogress &&
      financeAction === constants.FinanceTeamAction.SchedulePayment
    ) {
      return {
        text: "Payment Scheduled",
        color: "#2471a3",
        bgColor: "#c3daec",
      };
    }

    if (paymentProcess === constants.PaymentProcess.Completed && financeAction === constants.FinanceTeamAction.CancelPayment) {
      return {
        text: "Payment Cancelled",
        color: "#ef0a07",
        bgColor: "#fcd6d5",
      };
    }

    if (
      paymentProcess === constants.PaymentProcess.Completed ||
      (paymentProcess === constants.PaymentProcess.Completed && financeAction === constants.FinanceTeamAction.ProceedPayment)
    ) {
      return {
        text: "Payment Completed",
        color: "#229954",
        bgColor: "#d0f5e0",
      };
    }

    if (paymentProcess === constants.PaymentProcess.Inprogress && hasRequest && hasParent) {
      return { text: "Partially Paid", color: "#168f92", bgColor: "#d8f6f5" };
    }

    return { text: "To be Paid", color: "#ca6f1e", bgColor: "#f9e3d0" };
  }

  function getMyRequestStatus(rowData: IPaymentRequestData) {
    const status = rowData.Status;
    const approverStatus = rowData.ApproverStatus;
    const requesterEmail = rowData.PersonName?.EMail?.toLowerCase();

    const isManager = managerEmails.includes(requesterEmail);

    // Pending with Manager
    if (status === constants.RequestStatus.Inprogress && !approverStatus && !isManager) {
      return {
        text: "Pending with Manager",
        color: "#a16207",
        bgColor: "#fef3c7",
      };
    }

    // Pending with CEO
    if (status === constants.RequestStatus.Inprogress && (approverStatus || isManager)) {
      return { text: "Pending with CEO", color: "#5b5bd6", bgColor: "#ecebff" };
    }

    // Rejected by Manager
    if (status === constants.RequestStatus.Rejected && !rowData.FinalRejectedBy?.EMail) {
      return {
        text: "Rejected by Manager",
        color: "#c2410c",
        bgColor: "#ffedd5",
      };
    }

    // Rejected by CEO
    if (status === constants.RequestStatus.Rejected && rowData.FinalRejectedBy?.EMail) {
      return { text: "Rejected by CEO", color: "#b42318", bgColor: "#fee4e2" };
    }

    // fallback to normal dashboard status
    return getStatusDetails(rowData);
  }

  useEffect(() => {
    if (modalType === "EDIT") {
      setActiveEditTab(0);
    }
  }, [modalType]);

  const onRowClickHandler = (rowData: IPaymentRequestData) => {
    if (activeTab === 4) {
      // My Request tab → Edit mode
      onEditRequestClick(rowData);
    } else if (activeTab === 0 || activeTab === 1) {
      // All Request / Scheduled → Proceed mode
      onProceedClick(rowData);
    }
  };

  const resetDashboardFilters = () => {
    setSelectedStatus(null);
    setSelectedPaymentType(null);
    setSelectedRequestedBy(null);
    // setSelectedInvoice(null);
    setSearchText("");
    setShowFlaggedOnly(false);
  };

  const handleTabChange = (tabIndex: number) => {
    if (tabIndex === activeTab) return;

    resetDashboardFilters();
    setActiveTab(tabIndex);
  };

  const handleRequestSubmitted = async () => {
    await fetchPaymentRequestData();
    resetDashboardFilters();
    setActiveTab(4);
  };

  return {
    selecteStatus,
    selectePaymentType,
    selectedRequestedBy,
    searchText,
    showFlaggedOnly,
    setSelectedStatus,
    setSelectedPaymentType,
    setSelectedRequestedBy,
    setSearchText,
    setShowFlaggedOnly,
    activeTab,
    paymentRequestDataLoading,
    filteredPaymentRequests,
    allRequestPayments,
    showSideModal,
    setShowSideModal,
    modalType,
    editMode,
    selectedRow,
    status,
    paymentType,
    requestedByOptions,
    getDueStatus,
    fetchPaymentRequestData,
    toggleReviewFlag,
    completedDashboardData,
    fetchRequestPaymentData,
    refreshRequestInfoData,
    onAddNewRequestClick,
    onCloneRequestClick,
    getStatusDetails,
    getMyRequestStatus,
    onRowClickHandler,
    handleTabChange,
    handleRequestSubmitted,
  };
};

export default useDashboard;
