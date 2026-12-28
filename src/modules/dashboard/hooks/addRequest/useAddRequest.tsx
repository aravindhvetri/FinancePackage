/* eslint-disable @typescript-eslint/no-floating-promises */
import {
  FIXED_SUB_CATEGORY_LIST,
  MANDATORY_SUB_CATEGORY_LIST,
  SHORT_MONTHS,
  MARRIAGE_GIFT,
  MARRIAGE_GIFT_AMOUNT,
  TYPE_OF_SERVICE_OPTIONS,
} from "../../entities/constants";
import useCurrencySelection from "../useCurrencySelection";
import {
  IAddRequestProps,
  ISubCategoryOption,
  IYearOption,
} from "../../entities/types";
import {
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import { mapToDropdownOptions } from "../../../../shared/utils/DropdownUtils";
import {
  ICategoryData,
  IVendorData,
  ISubCategoryData,
  IFreelancerData,
  IProjectTagData,
  IDepartmentData,
  IEntityData,
  IPaymentTypeData,
} from "../../../../types/Types";
import {
  fetchCategoryChoices,
  fetchProjectTags,
  addNewRequest,
  createPaymentRequestFolder,
  uploadPaymentRequestAttachment,
  fetchDepartmentChoices,
  fetchEntityChoices,
  getRequestAttachments,
  fetchPaymentType,
  addNewSubCategory,
  addNewCategory,
  addPaymentTypeChoice,
  fetchVendors,
  fetchSubCategories,
  fetchFreelancers,
  fetchRecentRequestIds,
} from "../../services/DashboardServices";
import { useToastNotifier } from "../../../../context/ToastContext";

// Data and state layer for AddRequest.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useAddRequest = ({ context, onClose, selectedRow, refreshDashboard }: IAddRequestProps) => {
  const toast = useToastNotifier();
  const [categories, setCategories] = useState<ICategoryData[]>([]);

  const [selectedCategory, setSelectedCategory] = useState<ICategoryData | null>(
    null,
  );

  const [typeOfService, setTypeOfService] = useState<
    { Name: string; Id: string | null }[]
  >([]);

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
  const { currencies, selectedCurrency, setSelectedCurrency } =
    useCurrencySelection(selectedRow?.PaymentCurrencyId);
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

  const [showPopup, setShowPopup] = useState(false);

  const [popupType, setPopupType] = useState<"VENDOR" | "FREELANCER" | null>(
    null,
  );

  const [selectedVendorForPopup, setSelectedVendorForPopup] =
    useState<IVendorData | null>(null);

  const [selectedFreelancerForPopup, setSelectedFreelancerForPopup] =
    useState<IFreelancerData | null>(null);

  const [popupMode, setPopupMode] = useState<"ADD" | "VIEW">("ADD");
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<any>({});
  const [isCloneInitialized, setIsCloneInitialized] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showSubCategoryModal, setShowSubCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newSubCategoryName, setNewSubCategoryName] = useState("");
  const [paymentType, setpaymentType] = useState<IPaymentTypeData[]>([]);

  console.log("SelectedRow at AddRequest: ", selectedRow);

  console.log("SelectedRow file at AddRequest: ", files);

  const validateField = (name: string, value: any) => {
    let message = "";

    switch (name) {
      case "category":
        if (!value) message = "Category is required";
        break;
      case "amount":
        if (!value) {
          message = "Amount is required";
        } else if (!/^\d+(\.\d+)?$/.test(value)) {
          message = "Only numbers are allowed";
        } else if (Number(value) <= 0) {
          message = "Amount must be greater than 0";
        }
        break;

      case "spentBy":
        if (!value?.length) message = "Please select spend by person";
        break;

      case "department":
        if (!value) message = "Department is required";
        break;
      case "entity":
        if (!value) message = "Entity is required";
        break;
    }

    setErrors((prev: any) => ({
      ...prev,
      [name]: message,
    }));
  };

  const [selectedMonth, setSelectedMonth] = useState<{ Name: string } | null>(
    null,
  );

  const [years, setYears] = useState<IYearOption[]>([]);
  const [selectedYear, setSelectedYear] = useState<IYearOption | null>(null);
  const [description, setDescription] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const loadProjectTags = async () => {
      const { data, error } = await fetchProjectTags();
      if (data) {
        setTags(data);
      } else {
        toast.error("Failed to load roles");
      }
    };
    loadProjectTags();
  }, []);

  useEffect(() => {
    const loadDepartmentChoices = async () => {
      const { data, error } = await fetchDepartmentChoices();
      if (data) {
        setDepartment(data);
      } else {
        toast.error("Failed to load roles");
      }
    };
    loadDepartmentChoices();
  }, []);

  useEffect(() => {
    const loadEntityChoices = async () => {
      const { data, error } = await fetchEntityChoices();
      if (data) {
        setEntity(data);
      } else {
        toast.error("Failed to load entities");
      }
    };
    loadEntityChoices();
  }, []);

  useEffect(() => {
    const loadCatogories = async () => {
      const { data, error } = await fetchCategoryChoices();
      if (data) {
        setCategories(data.filter((category) => category.code !== "All"));
      } else {
        toast.error("Failed to load roles");
      }
    };
    loadCatogories();
  }, []);

  useEffect(() => {
    setTypeOfService(TYPE_OF_SERVICE_OPTIONS);
  }, []);

  const refreshVendors = useCallback(async () => {
    const { data } = await fetchVendors();
    if (data) {
      const filtered = data.filter(
        (item) => item.IsDeleted !== true && item.ActiveStatus === true,
      );
      setVendors(filtered);
    } else {
      toast.error("Failed to load vendors");
    }
  }, []);

  useEffect(() => {
    refreshVendors();
  }, [refreshVendors]);

  const refreshFreelancers = useCallback(async () => {
    const { data } = await fetchFreelancers();
    if (data) {
      const filtered = data.filter(
        (item) => item.IsDeleted !== true && item.ActiveStatus === true,
      );
      setFreelancers(filtered);
    } else {
      toast.error("Failed to load freelancers");
    }
  }, []);

  useEffect(() => {
    refreshFreelancers();
  }, [refreshFreelancers]);

  const loadSubCategories = async (): Promise<void> => {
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

  useEffect(() => {
    loadSubCategories();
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

  /*useEffect(() => {
    setSelectedTypeOfService(null);
    setSelectedVendor(null);
    setSelectedSubCategory(null);
    setSelectedFreelancers(null);
    setSelectedPaymentToVendor(null);
  }, [selectedCategory]);*/
  useEffect(() => {
    if (!selectedCategory) return;

    if (selectedRow) return; // cloning

    setSelectedTypeOfService(null);
    setSelectedVendor(null);
    setSelectedSubCategory(null);
    setSelectedFreelancers(null);
    setSelectedPaymentToVendor(null);
  }, [selectedCategory, selectedRow]);

  const getSubCategoryOptions = () => {
    if (!selectedCategory) return [];

    const categoryName = selectedCategory.name;

    if (
      categoryName === "Freelancer Payment" ||
      categoryName === "Vendor Payments"
    ) {
      return mapToDropdownOptions(typeOfService, {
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

  const isCategoryWithPayment =
    !!selectedCategory &&
    !isCategoryWithPaymentTwo &&
    selectedCategory.name !== "Labour Welfare Fund";

  const isSubCategoryMandatory =
    !!selectedCategory &&
    MANDATORY_SUB_CATEGORY_LIST.includes(selectedCategory.name);

  const canAddSubCategory =
    !!selectedCategory &&
    !FIXED_SUB_CATEGORY_LIST.includes(selectedCategory.name);

  const visiblePaymentTo = [
    "EB bills",
    "Telecommunication and internet Expenses",
    "Rent",
    //"PF",
    //"ESI",
    //"Professional tax",
    //"GST",
    //"TDS",
    "Vendor Payments",
    "Freelancer Payment",
    "Group health insurance",
    //"Salary",
    "Employee benefits",
    "Petty Cash",
  ];

  const isPaymentTo =
    !!selectedCategory && visiblePaymentTo.includes(selectedCategory.name);

  const subCategoryLabel =
    selectedCategory?.name === "Transfer of funds-miscellaneous"
      ? "Payment to"
      : "Sub-Category";
  const isMarriageGift = selectedSubCategory?.Name === MARRIAGE_GIFT;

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

  const validateBeforeConfirm = (): boolean => {
    // 1️⃣ Category
    if (!selectedCategory) {
      toast.warn("Please Select Category");
      return false;
    }

    const category = selectedCategory.name;

    // 2️⃣ Sub-category validations
    if (
      (category === "Freelancer Payment" || category === "Vendor Payments") &&
      !selectedTypeOfService
    ) {
      toast.warn("Please Select Sub-Category");
      return false;
    }

    // 3️⃣ Payment To validations
    if (category === "Freelancer Payment" && !selectedFreelancers) {
      toast.warn("Please Select Freelancer Name");
      return false;
    }

    if (category === "Vendor Payments" && !selectedPaymentToVendor) {
      toast.warn("Please Select Vendor Name");
      return false;
    }

    if (
      category === "Group health insurance" &&
      (!selectedSubCategory || !selectedPaymentToVendor)
    ) {
      toast.warn("Please Select Subcategory Type and Vendor Name");
      return false;
    }

    if (
      (category === "Transfer of funds-miscellaneous" ||
        category === "Labour Welfare Fund") &&
      !selectedPaymentToVendor
    ) {
      toast.warn("Please Select Vendor Name");
      return false;
    }

    if (
      [
        "Employee benefits",
        "Reimbursement",
        "EB bills",
        "Telecommunication and internet Expenses",
      ].includes(category) &&
      !selectedSubCategory
    ) {
      toast.warn(`Please Select ${category}`);
      return false;
    }

    if (
      category === "Rent" &&
      (!selectedSubCategory || !selectedPaymentToVendor)
    ) {
      toast.warn("Please Select Rent and Vendor Name");
      return false;
    }

    // 4️⃣ Month & Year validation
    if (
      ["Salary", "PF", "ESI", "Professional tax", "GST", "TDS"].includes(
        category,
      ) &&
      (!selectedMonth || !selectedYear)
    ) {
      toast.warn("Please Select Month and Year");
      return false;
    }

    // 5️⃣ Text field validations
    if (
      ["License", "Other", "Certification Reimbursement"].includes(category) &&
      !description.trim()
    ) {
      toast.warn(`Please Fill ${category}`);
      return false;
    }

    // 6️⃣ Amount
    if (!amount || Number(amount) <= 0) {
      toast.warn("Please enter amount to request");
      return false;
    }

    // 7️⃣ Spent By
    if (!selectedUsers.length) {
      toast.warn("Please select spend by person");
      return false;
    }

    if (!selectedDepartment) {
      toast.warn("Please select Practice");
      return false;
    }
    if (!selectedEntity) {
      toast.warn("Please select Entity");
      return false;
    }

    // ✅ All validations passed
    return true;
  };

  const getNewRequestId = async (): Promise<string> => {
    const today = new Date();

    const dd = String(today.getDate()).padStart(2, "0");
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const yy = String(today.getFullYear()).slice(-2);
    const prefix = `${dd}${mm}${yy}`;

    const items = await fetchRecentRequestIds(prefix);

    let nextNumber = 1;

    if (items.length > 0) {
      //const lastReq = items[items.length - 1].RequestID;
      const lastReq = items[0].RequestID;
      nextNumber = parseInt(lastReq.slice(6), 10) + 1;
    }

    return `${prefix}${String(nextNumber).padStart(2, "0")}`;
  };

  const buildRequestPayload = (requestId: string) => {
    const category = selectedCategory?.name;

    return {
      Date: new Date(),

      PersonNameId: context.pageContext.legacyPageContext.userId,

      PaymentType: category,

      /*PaymentFor:
        category === "Freelancer Payment"
          ? {
              Value: selectedFreelancers?.FreelancerName,
              Id: selectedFreelancers?.Id,
            }
          : null,*/
      PaymentForId:
        category === "Freelancer Payment" ? selectedFreelancers?.Id : null,

      VendorNameId: [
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
        "Salary",
      ].includes(category || "")
        ? selectedPaymentToVendor?.Id
        : null,

      TypeOfService:
        category === "Freelancer Payment" || category === "Vendor Payments"
          ? selectedTypeOfService?.Name
          : null,

      Others: category === "Other" ? description : null,
      LisenceFor: category === "License" ? description : null,
      CertificationName:
        category === "Certification Reimbursement" ? description : null,

      Amount: Number(amount),
      PaymentCurrencyId: selectedCurrency?.Id ?? null,

      InvoiceNotApplicable: checked,
      InvoiceNumber: invoiceNumber,

      Description: description,

      RequestID: requestId,

      RequestForsubCategoryId: ![
        "Vendor Payments",
        "Freelancer Payment",
        "Transfer of funds-miscellaneous",
        "Labour Welfare Fund",
      ].includes(category || "")
        ? (selectedSubCategory?.Id ?? null)
        : null,

      SubcategoryDate: [
        "Salary",
        "PF",
        "ESI",
        "Professional tax",
        "GST",
        "TDS",
      ].includes(category || "")
        ? `${selectedMonth?.Name}/${selectedYear?.Year}`
        : null,

      ApproverStatus: true,

      /*SpentBy: {
        "@odata.type":
          "#Microsoft.Azure.Connectors.SharePoint.SPListExpandedUser",
        Claims: `i:0#.f|membership|${selectedUsers[0]?.secondaryText}`,
        DisplayName: selectedUsers[0]?.text,
        Email: selectedUsers[0]?.secondaryText,
      },*/
      SpentById: selectedUsers?.[0]?.id ?? null,
      Department: selectedDepartment?.name,
      Entity: selectedEntity?.name,
      IsFinanceTeam: true,
      Tags: selecteTag?.Title,
    };
  };

  const createRequest = async () => {
    const requestId = await getNewRequestId();
    const payload = buildRequestPayload(requestId);

    const response = await addNewRequest(payload);
    return { id: response.data?.item, requestId };
  };

  const submitRequest = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { id, requestId } = await createRequest();
      // await uploadAttachments(id, requestId);
      if (files.length > 0) {
        await createPaymentRequestFolder(requestId);

        await Promise.all(
          files.map((file) => uploadPaymentRequestAttachment(requestId, file)),
        );
      }

      toast.success("Request added successfully");
      await refreshDashboard();
      setShowConfirm(false);
      onClose(); // optional: close modal
    } catch (err) {
      toast.error("Failed to submit request");
      console.error(err);
      setIsSubmitting(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      toast.warn("Main category is required");
      return;
    }

    const mainCategory = newCategoryName.trim();
    const subCategory = newSubCategoryName.trim();

    try {
      // duplicate check (main category)
      const existingMain = paymentType.some(
        (item) => item.name.toLowerCase() === mainCategory.toLowerCase(),
      );

      if (existingMain) {
        toast.warn("Main category already exists");
        return;
      }

      // STEP 1 — Add choice column category
      const choiceResult = await addPaymentTypeChoice(mainCategory);

      if (!choiceResult.success) {
        toast.error(choiceResult.message);
        return;
      }

      setCategories((currentCategories) =>
        currentCategories.some(
          (category) =>
            category.code.toLowerCase() === mainCategory.toLowerCase(),
        )
          ? currentCategories
          : [...currentCategories, { name: mainCategory, code: mainCategory }],
      );

      // STEP 2 — Add MainCategory list item
      const mainCategoryResponse = await addNewCategory({
        MainCategory: mainCategory,
      });

      if (mainCategoryResponse.error) {
        toast.error(
          "Category added in choice column but failed in MainCategory list",
        );

        return;
      }

      const mainCategoryID =
        mainCategoryResponse?.data?.data?.ID ||
        mainCategoryResponse?.data?.data?.ID;

      // STEP 3 — Add SubCategory (optional)
      if (subCategory) {
        const subCategoryResponse = await addNewSubCategory({
          Subcategory: subCategory,

          MaincategoryId: mainCategoryID, // lookup column requires Id
        });

        if (subCategoryResponse.error) {
          toast.error("Main category created but subcategory failed");

          return;
        }

        await loadSubCategories();
      }

      // refresh dropdown category list
      const { data } = await fetchPaymentType();

      if (data) {
        setpaymentType(data);
      }

      toast.success("Category created successfully");

      // reset modal state
      setNewCategoryName("");
      setNewSubCategoryName("");
      setShowCategoryModal(false);
    } catch (error) {
      console.error(error);

      toast.error("Something went wrong");
    }
  };

  useEffect(() => {
    document.body.style.overflow = showConfirm ? "hidden" : "auto";
  }, [showConfirm]);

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

  useEffect(() => {
    if (!selectedRow) return;

    const categoryMatch = categories.find(
      (c) => c.name === selectedRow.PaymentType,
    );

    if (categoryMatch) {
      setSelectedCategory(categoryMatch);
    }
  }, [selectedRow, categories]);

  useEffect(() => {
    const populateCloneData = async () => {
      if (!selectedRow) return;

      if (!selectedCategory) return;
      if (isCloneInitialized) return;

      if (selectedCategory.name !== selectedRow.PaymentType) return;

      // Wait until the required dropdown data is loaded
      if (
        !freelancers.length ||
        !tags.length ||
        !department.length ||
        !entity.length ||
        !typeOfService.length
      ) {
        return;
      }

      // TYPE OF SERVICE (Goods / Services)
      if (
        selectedRow.TypeOfService &&
        (selectedRow.PaymentType === "Vendor Payments" ||
          selectedRow.PaymentType === "Freelancer Payment")
      ) {
        const serviceMatch = typeOfService.find(
          (t) => t.Name === selectedRow.TypeOfService,
        );

        if (serviceMatch) {
          setSelectedTypeOfService(serviceMatch);
        }
      }

      // SUB CATEGORY
      if (selectedRow.RequestForsubCategoryId) {
        const subMatch = subCategories.find(
          (s) => s.Id === selectedRow.RequestForsubCategoryId,
        );

        if (subMatch) {
          setSelectedSubCategory(subMatch);
        }
      }

      // VENDOR
      if (selectedRow.VendorName?.Id) {
        const vendorMatch = vendors.find(
          (v) => v.Id === selectedRow.VendorName.Id,
        );

        if (vendorMatch) {
          setSelectedPaymentToVendor(vendorMatch);
          setSelectedVendor(vendorMatch);
        }
      }

      // FREELANCER
      if (selectedRow.PaymentFor?.Id) {
        const freelancerMatch = freelancers.find(
          (f) => f.Id === selectedRow.PaymentFor.Id,
        );

        if (freelancerMatch) {
          setSelectedFreelancers(freelancerMatch);
        }
      }

      // MONTH / YEAR
      if (selectedRow.SubcategoryDate) {
        const [month, year] = selectedRow.SubcategoryDate.split("/");

        const monthMatch = SHORT_MONTHS.find((m) => m.Name === month);
        const yearMatch = years.find((y) => y.Year.toString() === year);

        if (monthMatch) setSelectedMonth(monthMatch);
        if (yearMatch) setSelectedYear(yearMatch);
      }

      // AMOUNT
      setAmount(selectedRow.Amount?.toString() || "");

      // INVOICE
      setChecked(selectedRow.InvoiceNotApplicable || false);

      setInvoiceNumber(selectedRow.InvoiceNumber || "");

      // DESCRIPTION
      setDescription(selectedRow.Description || "");

      // TAG
      if (selectedRow.Tags) {
        const tagMatch = tags.find((tag) => tag.Title === selectedRow.Tags);

        if (tagMatch) {
          setSelectedTag(tagMatch);
        }
      }
      //DEPARTMENT
      if (selectedRow.Department) {
        const departmentMatch = department.find(
          (d) => d.name === selectedRow.Department,
        );

        if (departmentMatch) {
          setSelectedDepartment(departmentMatch);
        }
      }
      //Entity
      if (selectedRow.Entity) {
        const entityMatch = entity.find((e) => e.name === selectedRow.Entity);

        if (entityMatch) {
          setSelectedEntity(entityMatch);
        }
      }

      // SPENT BY
      /*if (selectedRow.SpentBy?.Email) {
      setSelectedUsers([
        {
          text: selectedRow.SpentBy.DisplayName,
          secondaryText: selectedRow.SpentBy.Email,
        },
      ]);
    }*/
      if (selectedRow.SpentBy) {
        setSelectedUsers([
          {
            id: selectedRow.SpentBy.Id,
            text: selectedRow.SpentBy.Title,
            secondaryText: selectedRow.SpentBy.EMail,
            loginName: selectedRow.SpentBy.EMail,
          },
        ]);
      }

      // Get original request attachments
      const result = await getRequestAttachments(String(selectedRow.RequestID));

      if (result.data && result.data.length > 0) {
        const clonedFiles = await Promise.all(
          result.data.map(async (attachment: any) => {
            const response = await fetch(attachment.FileRef);
            const blob = await response.blob();

            return new File([blob], attachment.FileLeafRef, {
              type: blob.type,
            });
          }),
        );

        setFiles(clonedFiles);
      }

      setIsCloneInitialized(true);
    };
    populateCloneData();
  }, [
    selectedCategory,
    selectedRow,
    vendors,
    freelancers,
    subCategories,
    tags,
    department,
    entity,
    years,
    SHORT_MONTHS,
    typeOfService,
  ]);

  useEffect(() => {
    setIsCloneInitialized(false);
  }, [selectedRow?.Id]);

  return {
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
    selectedUsers,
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
    showPopup,
    setShowPopup,
    popupType,
    selectedVendorForPopup,
    selectedFreelancerForPopup,
    popupMode,
    files,
    setFiles,
    isSubmitting,
    showCategoryModal,
    setShowCategoryModal,
    newCategoryName,
    setNewCategoryName,
    newSubCategoryName,
    setNewSubCategoryName,
    validateField,
    selectedMonth,
    setSelectedMonth,
    years,
    selectedYear,
    setSelectedYear,
    description,
    setDescription,
    showConfirm,
    setShowConfirm,
    refreshVendors,
    refreshFreelancers,
    getSubCategoryOptions,
    isCategoryWithPayment,
    isSubCategoryMandatory,
    currencies,
    selectedCurrency,
    setSelectedCurrency,
    canAddSubCategory,
    showSubCategoryModal,
    setShowSubCategoryModal,
    filteredSubCategories,
    loadSubCategories,
    isCategoryWithPaymentTwo,
    isPaymentTo,
    subCategoryLabel,
    isMarriageGift,
    isAddIcon,
    isPaymentToSelected,
    validateBeforeConfirm,
    submitRequest,
    handleAddCategory,
    handleAddClick,
    handleViewClick,
  };
};

export default useAddRequest;
