/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import { constants } from "../../../../config/constants";
import { getManagerApprovalStatus, getCeoApprovalStatus } from "../../utils/approvalUtils";
import {
  SHORT_MONTHS,
  MARRIAGE_GIFT,
  MARRIAGE_GIFT_AMOUNT,
  MANDATORY_SUB_CATEGORY_LIST,
  TYPE_OF_SERVICE_OPTIONS,
} from "../../entities/constants";
import {
  IRequestInfoProps,
  ISubCategoryOption,
  IYearOption,
} from "../../entities/types";
import {
  useState,
  useEffect,
  useMemo,
} from "react";
import { formatDate } from "../../../../shared/utils/TimeFormat";
import { mapToDropdownOptions } from "../../../../shared/utils/DropdownUtils";
import {
  ICategoryData,
  IVendorData,
  ISubCategoryData,
  IFreelancerData,
  IProjectTagData,
  IFTActionCategoryData,
  IDepartmentData,
  IEntityData,
} from "../../../../types/Types";
import {
  fetchCategoryChoices,
  fetchProjectTags,
  fetchFTActionChoices,
  fetchRequestPayment,
  fetchDepartmentChoices,
  fetchEntityChoices,
  fetchVendors,
  fetchSubCategories,
  fetchFreelancers,
  saveRequestInfo,
} from "../../services/DashboardServices";
import { useToastNotifier } from "../../../../context/ToastContext";
import useCurrencySelection from "../useCurrencySelection";
import { getRequestFormError } from "../../utils/requestValidation";

// Data and state layer for RequestInfo.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useRequestInfo = ({ selectedRow, mode, isEditing, refreshData, setIsEditing }: IRequestInfoProps) => {
  const toast = useToastNotifier();
  const [formData, setFormData] = useState<any | null>(null);
  // True once a payee is saved mid-edit: the form keeps the user's values.
  const keepEditsRef = React.useRef(false);
  const { currencies, selectedCurrency, setSelectedCurrency } =
    useCurrencySelection(selectedRow?.PaymentCurrencyId);
  const [categories, setCategories] = useState<ICategoryData[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<ICategoryData | null>(
    null,
  );

  const typeOfServices = TYPE_OF_SERVICE_OPTIONS;

  const [selectedTypeOfService, setSelectedTypeOfService] = useState<{
    Name: string;
    Id: string | null;
  } | null>(null);

  const [vendors, setVendors] = useState<IVendorData[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<IVendorData | null>(null);

  const [selectedPaymentToVendor, setSelectedPaymentToVendor] =
    useState<IVendorData | null>(null);

  const [subCategories, setSubCategories] = useState<ISubCategoryOption[]>([]);

  const [selectedSubCategory, setSelectedSubCategory] =
    useState<ISubCategoryOption | null>(null);

  const [freelancers, setFreelancers] = useState<IFreelancerData[]>([]);

  const [selectedFreelancers, setSelectedFreelancers] =
    useState<IFreelancerData | null>(null);

  const [amount, setAmount] = useState("");
  const [checked, setChecked] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const [tags, setTags] = useState<IProjectTagData[]>([]);
  const [selecteTag, setSelectedTag] = useState<IProjectTagData | null>(null);
  const [department, setDepartment] = useState<IDepartmentData[]>([]);

  const [selectedDepartment, setSelectedDepartment] =
    useState<IDepartmentData | null>(null);

  const [entity, setEntity] = useState<IEntityData[]>([]);

  const [selectedEntity, setSelectedEntity] = useState<IEntityData | null>(
    null,
  );

  const [ftAction, setFtAction] = useState<IFTActionCategoryData[]>([]);

  const [selectedFtAction, setSelectedFtAction] =
    useState<IFTActionCategoryData | null>(null);

  const [showFinancePopup, setShowFinancePopup] = useState(false);
  const [allRequestPayments, setAllRequestPayments] = useState<any[]>([]);
  const [showPopup, setShowPopup] = useState(false);

  const [popupType, setPopupType] = useState<"VENDOR" | "FREELANCER" | null>(
    null,
  );

  const [popupMode, setPopupMode] = useState<"ADD" | "VIEW" | "EDIT">("ADD");

  const [selectedVendorForPopup, setSelectedVendorForPopup] =
    useState<IVendorData | null>(null);

  const [selectedFreelancerForPopup, setSelectedFreelancerForPopup] =
    useState<IFreelancerData | null>(null);

  const vendorCategories = [
    "Vendor Payments",
    "EB bills",
    "Telecommunication and internet Expenses",
    "Rent",
    "PF",
    "ESI",
    "Professional tax",
    "GST",
    "TDS",
    "Group health insurance",
    "Transfer of funds-miscellaneous",
    "Labour Welfare Fund",
    "Salary",
  ];

  const handleAddClick = () => {
    if (!selectedCategory) return;

    if (vendorCategories.includes(selectedCategory.name)) {
      setPopupType("VENDOR");
    } else {
      setPopupType("FREELANCER");
    }

    setPopupMode("ADD");
    setShowPopup(true);
  };

  const handleViewClick = () => {
    if (!selectedCategory) return;

    if (vendorCategories.includes(selectedCategory.name)) {
      setPopupType("VENDOR");

      setSelectedVendorForPopup(
        selectedPaymentToVendor || selectedVendor || null,
      );
    } else {
      setPopupType("FREELANCER");

      setSelectedFreelancerForPopup(selectedFreelancers || null);
    }

    setPopupMode("VIEW");
    setShowPopup(true);
  };

  console.log("test");

  useEffect(() => {
    const loadFtActionCategories = async () => {
      const { data, error } = await fetchFTActionChoices();
      if (data) {
        setFtAction(data);
      } else {
        toast.error("Failed to load roles");
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadFtActionCategories();
  }, []);

  const onFinanceActionClick = () => {
    setShowFinancePopup(true);
  };

  const [selectedMonth, setSelectedMonth] = useState<{ Name: string } | null>(
    null,
  );

  const [years, setYears] = useState<IYearOption[]>([]);
  const [selectedYear, setSelectedYear] = useState<IYearOption | null>(null);
  const [description, setDescription] = useState("");

  useEffect(() => {
    const loadProjectTags = async () => {
      const { data } = await fetchProjectTags();
      if (data) {
        setTags(data);
      } else {
        toast.error("Failed to load roles");
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadProjectTags();
  }, []);

  useEffect(() => {
    const loadDepartmentChoices = async () => {
      const { data } = await fetchDepartmentChoices();
      if (data) {
        setDepartment(data);
      } else {
        toast.error("Failed to load roles");
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadDepartmentChoices();
  }, []);

  useEffect(() => {
    const loadEntityChoices = async () => {
      const { data } = await fetchEntityChoices();
      if (data) {
        setEntity(data);
      } else {
        toast.error("Failed to load entities");
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadEntityChoices();
  }, []);

  useEffect(() => {
    const loadCatogories = async () => {
      const { data } = await fetchCategoryChoices();
      if (data) {
        setCategories(data);
      } else {
        toast.error("Failed to load roles");
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadCatogories();
  }, []);

  useEffect(() => {
    if (!selectedRow || categories.length === 0) return;
    if (keepEditsRef.current) return;

    const category = categories.find((c) => c.name === selectedRow.PaymentType);

    if (category) {
      setSelectedCategory(category);
    }
  }, [selectedRow, categories]);

  // Loads the active vendors for the Payment To dropdown.
  const loadVendors = async (): Promise<void> => {
    const { data } = await fetchVendors();
    if (data) {
      const filtered = data.filter(
        (item) => item.IsDeleted !== true && item.ActiveStatus === true,
      );
      setVendors(filtered);
      setSelectedPaymentToVendor(
        (current) =>
          filtered.find((item) => item.Id === current?.Id) ?? current,
      );
      setSelectedVendor(
        (current) =>
          filtered.find((item) => item.Id === current?.Id) ?? current,
      );
    } else {
      toast.error("Failed to load roles");
    }
  };

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadVendors();
  }, []);

  // Loads the active freelancers for the Payment To dropdown.
  const loadFreelancers = async (): Promise<void> => {
    const { data } = await fetchFreelancers();
    if (data) {
      const filtered = data.filter(
        (item) => item.IsDeleted !== true && item.ActiveStatus === true,
      );
      setFreelancers(filtered);
      setSelectedFreelancers(
        (current) =>
          filtered.find((item) => item.Id === current?.Id) ?? current,
      );
    } else {
      toast.error("Failed to load roles");
    }
  };

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadFreelancers();
  }, []);

  // Reloads names and the request after a payee popup save.
  const refreshPayees = async (): Promise<void> => {
    // Stops the reload below from overwriting unsaved changes.
    if (isEditing) keepEditsRef.current = true;

    await Promise.all([loadVendors(), loadFreelancers()]);
    refreshData();
  };

  useEffect(() => {
    const loadSubCategories = async () => {
      const { data } = await fetchSubCategories();

      if (data) {
        setSubCategories(
          data.map((item: ISubCategoryData) => ({
            Name: item.Subcategory,
            Id: item.Id,
            MainCategory: item.Maincategory?.MainCategory ?? "",
          })),
        );
      } else {
        toast.error("Failed to load sub categories");
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadSubCategories();
  }, []);

  useEffect(() => {
    const loadPayments = async () => {
      const response = await fetchRequestPayment();

      if (response.data) {
        setAllRequestPayments(response.data);
      }
    };

    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadPayments();
  }, []);

  useEffect(() => {
    const currentYear = new Date().getFullYear() - 2;

    const generatedYears: IYearOption[] = [];

    for (let i = 0; i <= 6; i++) {
      generatedYears.push({ Year: currentYear + i });
    }

    setYears(generatedYears);
  }, []);

  const filteredSubCategories = useMemo(() => {
    if (!selectedCategory) return [];

    return subCategories.filter(
      (sc) => sc.MainCategory === selectedCategory.name,
    );
  }, [selectedCategory, subCategories]);

  const visibleCategoriesTwo = [
    "Salary",
    "PF",
    "ESI",
    "Professional tax",
    "GST",
    "TDS",
  ];

  const isCategoryWithPaymentTwo =
    !!selectedCategory && visibleCategoriesTwo.includes(selectedCategory.name);

  const isCategoryWithPayment = !!selectedCategory && !isCategoryWithPaymentTwo;

  const visiblePaymentTo = [
    "EB bills",
    "Telecommunication and internet Expenses",
    "Rent",
    "PF",
    "ESI",
    "Professional tax",
    "GST",
    "TDS",
    "Vendor Payments",
    "Freelancer Payment",
    "Group health insurance",
    "Salary",
  ];

  const isPaymentTo =
    !!selectedCategory && visiblePaymentTo.includes(selectedCategory.name);

  const subCategoryLabel =
    selectedCategory?.name === "Transfer of funds-miscellaneous" ||
    selectedCategory?.name === "Labour Welfare Fund"
      ? "Payment to"
      : "Sub-Category";
  const isMarriageGift = selectedSubCategory?.Name === MARRIAGE_GIFT;
  // Mandatory markers follow Add New Request.
  const isSubCategoryMandatory =
    !!selectedCategory &&
    (MANDATORY_SUB_CATEGORY_LIST.includes(selectedCategory.name) ||
      selectedCategory.name === "Labour Welfare Fund");

  useEffect(() => {
    if (isMarriageGift) {
      setAmount(MARRIAGE_GIFT_AMOUNT);
    } else {
      setAmount("");
    }
  }, [isMarriageGift]);

  const addIcon = [
    "Freelancer Payment",
    "Vendor Payments",
    "EB bills",
    "Telecommunication and internet Expenses",
    "Rent",
    "PF",
    "ESI",
    "Professional tax",
    "GST",
    "Group health insurance",
    "Transfer of funds-miscellaneous",
    "Labour Welfare Fund",
    "Salary",
    "TDS",
  ];

  const isAddIcon =
    !!selectedCategory && addIcon.includes(selectedCategory.name);

  const isPaymentToSelected = !!(selectedCategory?.name === "Freelancer Payment"
    ? selectedFreelancers
    : selectedPaymentToVendor);

  useEffect(() => {
    if (!selectedRow || keepEditsRef.current) return;

    // basic values
    setAmount(selectedRow.Amount?.toString() || "");
    setInvoiceNumber(selectedRow.InvoiceNumber || "");
    setDescription(selectedRow.Description || "");
    setChecked(selectedRow.InvoiceNotApplicable || false);

    // month & year
    if (selectedRow.SubcategoryDate) {
      const [month, year] = selectedRow.SubcategoryDate.split("/");

      const monthObj = SHORT_MONTHS.find((m) => m.Name === month);
      const yearObj = years.find((y) => y.Year === Number(year));

      if (monthObj) setSelectedMonth(monthObj);
      if (yearObj) setSelectedYear(yearObj);
    }

    // category
    const categoryObj = categories.find(
      (c) => c.name === selectedRow.PaymentType,
    );
    if (categoryObj) {
      setSelectedCategory(categoryObj);
    }

    if (selectedRow.RequestForsubCategoryId) {
      const sub = subCategories.find(
        (s) => s.Id === selectedRow.RequestForsubCategoryId,
      );

      if (sub) {
        if (
          selectedRow.PaymentType === "Freelancer Payment" ||
          selectedRow.PaymentType === "Vendor Payments"
        ) {
          // ⚠️ IMPORTANT: map correctly instead of direct assign
          const matchedType = typeOfServices.find((t) => t.Name === sub.Name);

          if (matchedType) {
            setSelectedTypeOfService(matchedType);
          }
        } else if (
          selectedRow.PaymentType === "Transfer of funds-miscellaneous" ||
          selectedRow.PaymentType === "Labour Welfare Fund"
        ) {
          const vendor = vendors.find(
            (v) => v.Id === selectedRow.VendorName?.Id,
          );
          if (vendor) setSelectedVendor(vendor);
        } else {
          setSelectedSubCategory(sub);
        }
      }
    }

    // vendor
    if (selectedRow.VendorName?.Id) {
      const vendor = vendors.find((v) => v.Id === selectedRow.VendorName.Id);
      if (vendor) {
        setSelectedPaymentToVendor(vendor);
        // Also shown in the "Payment to" sub-category dropdown.
        setSelectedVendor(vendor);
      }
    }

    // spent by (the people picker does not report its default selection)
    if (selectedRow.SpentBy) {
      setSelectedUsers([
        {
          id: selectedRow.SpentBy.Id,
          secondaryText: selectedRow.SpentBy.EMail,
        },
      ]);
    }

    // freelancer
    if (selectedRow.PaymentFor?.Id) {
      const freelancer = freelancers.find(
        (f) => f.Id === selectedRow.PaymentFor.Id,
      );
      if (freelancer) setSelectedFreelancers(freelancer);
    }

    // tag
    /*if (selectedRow.Tags?.Id) {
      const tag = tags.find((t) => t.Id === selectedRow.Tags.Id);
      if (tag) setSelectedTag(tag);
    }*/
    if (selectedRow.Tags) {
      const tagMatch = tags.find((tag) => tag.Title === selectedRow.Tags);

      if (tagMatch) {
        setSelectedTag(tagMatch);
      }
    }

    if (selectedRow.Department) {
      const departmentMatch = department.find(
        (dep) => dep.name === selectedRow.Department,
      );
      if (departmentMatch) {
        setSelectedDepartment(departmentMatch);
      }
    }
    if (selectedRow.Entity) {
      const entityMatch = entity.find((e) => e.name === selectedRow.Entity);
      if (entityMatch) {
        setSelectedEntity(entityMatch);
      }
    }
    if (selectedRow.FinanceTeamAction) {
      const ftActionMatch = ftAction.find(
        (e) => e.name === selectedRow.FinanceTeamAction,
      );
      if (ftActionMatch) {
        setSelectedFtAction(ftActionMatch);
      }
    }
  }, [
    selectedRow,
    categories,
    subCategories,
    vendors,
    freelancers,
    tags,
    department,
    entity,
    years,
    ftAction,
  ]);

  const managerStatus = getManagerApprovalStatus(selectedRow);

  const getSubCategoryOptions = () => {
    if (!selectedCategory) return [];

    const categoryName = selectedCategory.name;

    if (
      categoryName === "Freelancer Payment" ||
      categoryName === "Vendor Payments"
    ) {
      return mapToDropdownOptions(typeOfServices, {
        label: (i) => i.Name,
        value: (i) => i,
      });
    }

    if (
      categoryName === "Transfer of funds-miscellaneous" ||
      categoryName === "Labour Welfare Fund"
    ) {
      return mapToDropdownOptions(vendors, {
        label: (i) => i.VendorName, // adjust field if different
        value: (i) => i,
      });
    }

    return mapToDropdownOptions(filteredSubCategories, {
      label: (i) => i.Name,
      value: (i) => i,
    });
  };



  const ceoApprovalText = getCeoApprovalStatus(selectedRow);

  const getOverallRequestStatus = (
    row: typeof selectedRow | undefined,
  ): string => {
    if (!row) return "-";

    const status = row.Status;
    const paymentProcess = row.PaymentProcess ?? "";
    const financeAction = row.FinanceTeamAction ?? "";

    const hasRequest = allRequestPayments.some(
      (item) => item.RequestID === row.Id,
    );

    const relatedRequest = allRequestPayments.find(
      (item) => item.RequestID === row.Id,
    );

    const hasParent =
      relatedRequest &&
      allRequestPayments.some(
        (item) => item.ParentReqPayID === relatedRequest.Id,
      );

    // 1. Pending with CEO
    if (
      status === constants.RequestStatus.Inprogress &&
      row.ApproverStatus === true &&
      row.CEOStatus === false
    ) {
      return "Pending with CEO";
    }

    // 2. Rejected by CEO
    if (status === constants.RequestStatus.Rejected) {
      return "Rejected by CEO";
    }

    if (
      status === constants.RequestStatus.Approved &&
      paymentProcess === constants.PaymentProcess.Inprogress &&
      hasRequest &&
      hasParent
    ) {
      return "Partially Paid";
    }

    // 3. Payment On Hold
    if (
      status === constants.RequestStatus.Approved &&
      paymentProcess === constants.PaymentProcess.Inprogress &&
      financeAction === constants.FinanceTeamAction.OnHold
    ) {
      return "Payment On Hold";
    }

    // 4. Scheduled Payment
    if (
      financeAction === constants.FinanceTeamAction.SchedulePayment &&
      paymentProcess === constants.PaymentProcess.Inprogress &&
      status === constants.RequestStatus.Approved
    ) {
      return row.PaymentScheduledDate
        ? `Scheduled On ${formatDate(row.PaymentScheduledDate)}`
        : "Scheduled";
    }

    // 5. Payment Cancelled
    if (
      status === constants.RequestStatus.Approved &&
      paymentProcess === constants.PaymentProcess.Completed &&
      financeAction === constants.FinanceTeamAction.CancelPayment
    ) {
      return "Payment Cancelled";
    }

    // 6. Pending for Payment
    if (status === constants.RequestStatus.Approved && paymentProcess === constants.PaymentProcess.Inprogress) {
      return "Pending for Payment";
    }

    // 7. Payment Completed
    if (status === constants.RequestStatus.Approved && paymentProcess === constants.PaymentProcess.Completed) {
      return "Payment Completed";
    }

    return "-";
  };

  const overallStatusText = getOverallRequestStatus(selectedRow);

  const updateRequest = async () => {
    if (!selectedRow?.Id) {
      toast.error("Invalid request");
      return;
    }

    const category =
      selectedCategory?.name ??
      formData?.Category ??
      selectedRow?.PaymentType;

    // These categories pick the vendor in the sub-category dropdown.
    const chosenVendor =
      category === "Transfer of funds-miscellaneous" ||
      category === "Labour Welfare Fund"
        ? selectedVendor
        : selectedPaymentToVendor;

    const formError = getRequestFormError({
      category: selectedCategory?.name,
      typeOfService: selectedTypeOfService,
      subCategory: selectedSubCategory,
      vendor: chosenVendor,
      freelancer: selectedFreelancers,
      month: selectedMonth,
      year: selectedYear,
      description,
      amount,
      invoiceApplicable: checked,
      invoiceNumber,
      hasSpentBy: selectedUsers.length > 0,
      department: selectedDepartment,
      entity: selectedEntity,
    });
    if (formError) {
      toast.warn(formError);
      return;
    }

    const isSameCategory = category === selectedRow?.PaymentType;
    const paymentForId =
      category === "Freelancer Payment"
        ? (selectedFreelancers?.Id ??
          (isSameCategory ? selectedRow?.PaymentFor?.Id : null))
        : null;
    const vendorNameId = vendorCategories.includes(category || "")
      ? (chosenVendor?.Id ??
        (isSameCategory ? selectedRow?.VendorName?.Id : null))
      : null;
    const requestSubCategoryId = [
      "Vendor Payments",
      "Freelancer Payment",
      "Transfer of funds-miscellaneous",
      "Labour Welfare Fund",
    ].includes(category || "")
      ? null
      : (selectedSubCategory?.Id ?? null);

    const payload = {
      PaymentType: category,
      Amount: amount,
      PaymentCurrencyId:
        selectedCurrency?.Id ?? selectedRow?.PaymentCurrencyId ?? null,
      InvoiceNotApplicable: checked,
      InvoiceNumber: invoiceNumber,
      TypeOfService:
        category === "Freelancer Payment" || category === "Vendor Payments"
          ? (selectedTypeOfService?.Name ??
            (isSameCategory ? selectedRow?.TypeOfService : null))
          : null,
      Description: formData?.Description,
      RequestForsubCategoryId: requestSubCategoryId,
      SubcategoryDate: isCategoryWithPaymentTwo
        ? `${selectedMonth?.Name}/${selectedYear?.Year}`
        : null,
      Tags: formData?.Tags,
      Department: formData?.Department,
      Entity: formData?.Entity,
      // SpentById: selectedUsers?.[0]?.id || null,
      SpentById: selectedUsers?.[0]?.id || selectedRow?.SpentBy?.Id || null,
      FinanceTeamAction: formData?.FinanceTeamAction,
      PaymentForId: paymentForId,
      VendorNameId: vendorNameId,
    };

    try {
      await saveRequestInfo(selectedRow?.Id, payload);
      toast.success("Request updated successfully");
      keepEditsRef.current = false;
      setIsEditing(false);
      refreshData();
    } catch (err) {
      toast.error("Failed to update request");
      console.error(err);
    }
  };

  const isInitialLoad = React.useRef(true);

  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }

    if (selectedCategory?.name === selectedRow?.PaymentType) return;

    // ✅ Reset only when user actually changes category
    setSelectedTypeOfService(null);
    setSelectedVendor(null);
    setSelectedSubCategory(null);
    setSelectedFreelancers(null);
    setSelectedPaymentToVendor(null);
  }, [selectedCategory]);

  useEffect(() => {
    if (!selectedRow || typeOfServices.length === 0) return;
    if (keepEditsRef.current) return;

    const selectedTypeOfService = typeOfServices.find(
      (c) => c.Name === selectedRow.TypeOfService,
    );

    if (selectedTypeOfService) {
      setSelectedTypeOfService(selectedTypeOfService);
    }
  }, [selectedRow, selectedCategory]);

  const isProcessLocked =
    selectedRow?.FinanceTeamAction === constants.FinanceTeamAction.CancelPayment ||
    selectedRow?.PaymentProcess === constants.PaymentProcess.Completed;

  const isFieldDisabled = mode === "PROCEED" ? true : !isEditing;

  console.log("selectedRowww", selectedRow);

  return {
    setFormData,
    categories,
    selectedCategory,
    setSelectedCategory,
    selectedTypeOfService,
    setSelectedTypeOfService,
    vendors,
    selectedVendor,
    setSelectedVendor,
    selectedPaymentToVendor,
    setSelectedPaymentToVendor,
    selectedSubCategory,
    setSelectedSubCategory,
    freelancers,
    selectedFreelancers,
    setSelectedFreelancers,
    amount,
    setAmount,
    checked,
    setChecked,
    invoiceNumber,
    setInvoiceNumber,
    setSelectedUsers,
    tags,
    selecteTag,
    setSelectedTag,
    department,
    selectedDepartment,
    setSelectedDepartment,
    entity,
    selectedEntity,
    setSelectedEntity,
    ftAction,
    selectedFtAction,
    setSelectedFtAction,
    showFinancePopup,
    setShowFinancePopup,
    showPopup,
    setShowPopup,
    popupType,
    popupMode,
    setPopupMode,
    refreshPayees,
    selectedVendorForPopup,
    selectedFreelancerForPopup,
    handleAddClick,
    handleViewClick,
    selectedMonth,
    setSelectedMonth,
    years,
    selectedYear,
    setSelectedYear,
    description,
    setDescription,
    currencies,
    selectedCurrency,
    setSelectedCurrency,
    isCategoryWithPayment,
    isCategoryWithPaymentTwo,
    isPaymentTo,
    subCategoryLabel,
    isSubCategoryMandatory,
    isMarriageGift,
    isAddIcon,
    isPaymentToSelected,
    managerStatus,
    getSubCategoryOptions,
    ceoApprovalText,
    overallStatusText,
    updateRequest,
    isProcessLocked,
    isFieldDisabled,
  };
};

export default useRequestInfo;
