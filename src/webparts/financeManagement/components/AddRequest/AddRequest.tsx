/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "./AddRequest.module.scss";
import { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "primereact/button";
import SideModal from "../SideModal/SideModal";
import InputField from "../InputField/InputField";
import { mapToDropdownOptions } from "../../../../utils/dropdown";
import {
  CategoryData,
  VendorData,
  SubCategoryData,
  FreelancerData,
  ProjectTagData,
  IDepartmentData,
  IEntityData,
  PaymentTypeData,
} from "../../../../types";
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
} from "../../../../CommonServices/PaymentRequestService";
import { toast } from "react-toastify";
import { fetchVendors } from "../../../../CommonServices/VendorService";
import { fetchSubCategories } from "../../../../CommonServices/CategoryService";
import { fetchFreelancers } from "../../../../CommonServices/FreelancerService";
import { PrincipalType } from "@pnp/spfx-controls-react/lib/PeoplePicker";
import SPServices from "../../../../CommonServices/SPServices";
import AddVendor from "../AddVendor/AddVendor";
import AddFreelancer from "../AddFreelancer/AddFreelancer";

interface AddRequestProps {
  context: any;
  onClose: () => void;
  onAddNewRequestClick: () => void;
  selectedRow?: any;
  refreshDashboard: () => Promise<void>;
}

type SubCategoryOption = {
  Name: string;
  Id: number;
  MainCategory: string;
};

type YearOption = {
  Year: number;
};

const months = [
  { Name: "Jan" },
  { Name: "Feb" },
  { Name: "Mar" },
  { Name: "Apr" },
  { Name: "May" },
  { Name: "Jun" },
  { Name: "Jul" },
  { Name: "Aug" },
  { Name: "Sep" },
  { Name: "Oct" },
  { Name: "Nov" },
  { Name: "Dec" },
];

// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function AddRequest({
  context,
  onClose,
  selectedRow,
  refreshDashboard,
}: AddRequestProps) {
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<CategoryData | null>(
    null,
  );
  const [typeOfService, setTypeOfService] = useState<
    { Name: string; Id: string | null }[]
  >([]);
  const [selectedTypeOfService, setSelectedTypeOfService] = useState<{
    Name: string;
    Id: string | null;
  } | null>(null);
  const [vendors, setVendors] = useState<VendorData[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<VendorData | null>(null);
  const [selectedPaymentToVendor, setSelectedPaymentToVendor] =
    useState<VendorData | null>(null);
  const [subCategories, setSubCategories] = useState<SubCategoryOption[]>([]);
  const [selectedSubCategory, setSelectedSubCategory] =
    useState<SubCategoryOption | null>(null);
  const [freelancers, setFreelancers] = useState<FreelancerData[]>([]);
  const [selectedFreelancers, setSelectedFreelancers] =
    useState<FreelancerData | null>(null);
  const [amount, setAmount] = useState("");
  const [checked, setChecked] = useState(false);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const [tags, setTags] = useState<ProjectTagData[]>([]);
  const [selecteTag, setSelectedTag] = useState<ProjectTagData | null>(null);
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
    useState<VendorData | null>(null);
  const [selectedFreelancerForPopup, setSelectedFreelancerForPopup] =
    useState<FreelancerData | null>(null);
  const [popupMode, setPopupMode] = useState<"ADD" | "VIEW">("ADD");
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<any>({});
  const [isCloneInitialized, setIsCloneInitialized] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newSubCategoryName, setNewSubCategoryName] = useState("");
  const [paymentType, setpaymentType] = useState<PaymentTypeData[]>([]);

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

  const [years, setYears] = useState<YearOption[]>([]);
  const [selectedYear, setSelectedYear] = useState<YearOption | null>(null);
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
    setTypeOfService([
      {
        Name: "Goods",
        Id: null,
      },
      {
        Name: "Services",
        Id: null,
      },
    ]);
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

  useEffect(() => {
    const loadSubCategories = async () => {
      const { data } = await fetchSubCategories();

      if (data) {
        setSubCategories(
          data.map((item: SubCategoryData) => ({
            Name: item.Subcategory,
            Id: item.Id,
            MainCategory: item.Maincategory?.MainCategory ?? "",
          })),
        );
      } else {
        toast.error("Failed to load sub categories");
      }
    };

    loadSubCategories();
  }, []);

  useEffect(() => {
    const currentYear = new Date().getFullYear() - 2;

    const generatedYears: YearOption[] = [];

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
      categoryName === "Vendor Payments" ||
      categoryName === "EB bills" ||
      categoryName === "Rent" ||
      categoryName === "Telecommunication and internet Expenses"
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

  const visibleCategories = [
    "Freelancer Payment",
    "Vendor Payments",
    "Employee benefits",
    "Reimbursement",
    "EB bills",
    "Telecommunication and internet Expenses",
    "Rent",
    "Group health insurance",
    "Transfer of funds-miscellaneous",
    //"Labour Welfare Fund",
  ];

  const isCategoryWithPayment =
    !!selectedCategory && visibleCategories.includes(selectedCategory.name);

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

  const labelNames = [
    "Freelancer Payment",
    "Vendor Payments",
    "Employee benefits",
    "Reimbursement",
    "EB bills",
    "Telecommunication and internet Expenses",
    "Rent",
    "Group health insurance",
    "TDS",
  ];

  const isSubCategory =
    !!selectedCategory && labelNames.includes(selectedCategory.name);

  const subCategoryLabel = isSubCategory ? "Sub-Category" : "Payment to";

  const isMarriageGift = selectedSubCategory?.Name === "Marriage Gift";

  useEffect(() => {
    if (isMarriageGift) {
      setAmount("50000");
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

    const items = await SPServices.SPReadItems<any>({
      Listname: "PaymentRequestDetails",
      Select: "ID,RequestID,Created",
      Filter: `substringof('${prefix}', RequestID)`,
      Orderby: "Created",
      Orderbydecorasc: false,
      Topcount: 50,
    });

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

        const monthMatch = months.find((m) => m.Name === month);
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
    months,
    typeOfService,
  ]);

  useEffect(() => {
    setIsCloneInitialized(false);
  }, [selectedRow?.Id]);

  return (
    <div className={styles.container}>
      <div className={styles.formGrid}>
        <InputField
          type="dropdown"
          label={
            <span className={styles.labelWithIcon}>
              <span className={styles.categoryLabel}>Category</span>
              {/* <span className={styles.iconGroup}> */}
              <i
                className="fa-solid fa-plus"
                title="Add"
                onClick={() => setShowCategoryModal(true)}
              />
              {/* </span> */}
            </span>
          }
          id="category"
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.value);
            validateField("category", e.value);
          }}
          options={mapToDropdownOptions(categories, {
            label: (i) => i.name,
            value: (i) => i,
          })}
          labelClassName={styles.iconLabel}
          placeholder="Select"
          className={styles.iconDropdown}
          checkmark
          highlightOnSelect={false}
        />

        {isCategoryWithPayment && (
          <InputField
            type="dropdown"
            label={subCategoryLabel}
            id="subCategory"
            //value={selectedTypeOfService}
            value={
              selectedCategory?.name === "Freelancer Payment" ||
              selectedCategory?.name === "Vendor Payments"
                ? selectedTypeOfService
                : selectedCategory?.name ===
                      "Transfer of funds-miscellaneous" ||
                    selectedCategory?.name === "Labour Welfare Fund"
                  ? selectedVendor
                  : selectedSubCategory
            }
            //onChange={(e) => setSelectedTypeOfService(e.value)}
            onChange={(e) => {
              if (
                selectedCategory?.name === "Freelancer Payment" ||
                selectedCategory?.name === "Vendor Payments"
              ) {
                setSelectedTypeOfService(e.value);
              } else if (
                selectedCategory?.name === "Transfer of funds-miscellaneous" ||
                selectedCategory?.name === "Labour Welfare Fund"
              ) {
                setSelectedVendor(e.value);
              } else {
                setSelectedSubCategory(e.value);
              }
            }}
            options={getSubCategoryOptions()}
            placeholder="Select"
            className="w-full"
            checkmark
            highlightOnSelect={false}
            labelClassName={styles.categoryLabel}
          />
        )}
        {isCategoryWithPaymentTwo && (
          <div className={styles.halfColumn}>
            <div className={styles.splitField}>
              <InputField
                type="dropdown"
                label="Month"
                id="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.value)}
                options={mapToDropdownOptions(months, {
                  label: (i) => i.Name,
                  value: (i) => i,
                })}
                placeholder="Select"
                className="w-full"
                checkmark
                highlightOnSelect={false}
              />

              <InputField
                type="dropdown"
                label="Year"
                id="year"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.value)}
                options={mapToDropdownOptions(years, {
                  label: (i) => i.Year.toString(),
                  value: (i) => i,
                })}
                placeholder="Select"
                className="w-full"
                checkmark
                highlightOnSelect={false}
              />
            </div>
          </div>
        )}

        {isPaymentTo && (
          <div className={styles.paymentToField}>
            <label className={styles.paymentToHeader} htmlFor="paymentto">
              <span className={styles.labelWithIcon2}>
                <span className={styles.categoryLabel}>Payment To</span>
                <span className={styles.iconGroup}>
                  {isAddIcon && (
                    <i
                      className="fa-solid fa-plus"
                      title="Add"
                      onClick={handleAddClick}
                    />
                  )}
                  {isPaymentToSelected && (
                    <i
                      className="fa-regular fa-eye"
                      title="View"
                      onClick={handleViewClick}
                    />
                  )}
                </span>
              </span>
            </label>
            <InputField
              type="dropdown"
              key={selectedCategory?.name ?? ""}
              id="paymentto"
              value={
                selectedCategory?.name === "Freelancer Payment"
                  ? selectedFreelancers
                  : selectedPaymentToVendor
              }
              onChange={(e) => {
                if (selectedCategory?.name === "Freelancer Payment") {
                  setSelectedFreelancers(e.value);
                } else {
                  setSelectedPaymentToVendor(e.value);
                }
              }}
              options={
                selectedCategory?.name === "Freelancer Payment"
                  ? mapToDropdownOptions(freelancers, {
                      label: (i) => i.FreelancerName, // adjust field name if needed
                      value: (i) => i,
                    })
                  : mapToDropdownOptions(vendors, {
                      label: (i) => i.VendorName,
                      value: (i) => i,
                    })
              }
              placeholder="Select"
              className={styles.paymentToDropdown}
              inputAreaClassName={styles.paymentToInputArea}
              checkmark
              highlightOnSelect={false}
              filter
              filterPlaceholder="Search"
            />
          </div>
        )}
        <InputField
          type="input-text"
          label="Amount"
          id="amount"
          className="w-full"
          placeholder="Enter"
          value={amount}
          disabled={isMarriageGift}
          onKeyDown={(e) => {
            if (e.ctrlKey || e.metaKey) {
              return;
            }
            if (
              [
                "Backspace",
                "Delete",
                "ArrowLeft",
                "ArrowRight",
                "Tab",
              ].includes(e.key)
            )
              return;

            if (!/^[0-9.]$/.test(e.key)) {
              e.preventDefault();
            }

            if (e.key === "." && amount.includes(".")) {
              e.preventDefault();
            }
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text");

            if (!/^\d*\.?\d*$/.test(pasted)) {
              e.preventDefault();
            }
          }}
          onChange={(e) => setAmount(e.target.value)}
          labelClassName={styles.categoryLabel}
        />

        <div className={styles.toggleField}>
          <label className={styles.toggleLabel}>Invoice Applicable</label>
          <input
            className={styles.checkBox}
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
          />
        </div>

        {checked && (
          <InputField
            type="input-text"
            label="Invoice Number"
            id="invoicenumber"
            className="w-full"
            placeholder="Enter"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
          />
        )}

        <InputField
          type="dropdown"
          label="Tag"
          id="tag"
          value={selecteTag}
          onChange={(e) => setSelectedTag(e.value)}
          options={mapToDropdownOptions(tags, {
            label: (i) => i.Title,
            value: (i) => i,
          })}
          placeholder="Select"
          className="w-full"
          checkmark
          highlightOnSelect={false}
        />
        <InputField
          type="people-picker"
          label="Spent By"
          id="spendby"
          context={context}
          personSelectionLimit={1}
          showtooltip={true}
          ensureUser={true}
          principalTypes={[PrincipalType.User]} // ✅ this is valid
          webAbsoluteUrl={context.pageContext.web.absoluteUrl}
          defaultSelectedUsers={
            selectedUsers.length > 0 ? [selectedUsers[0].secondaryText] : []
          }
          onChange={(items) => {
            const filtered = items.filter(
              (u) =>
                !u.loginName?.toUpperCase().includes("EXT") &&
                u.secondaryText &&
                u.secondaryText !== "",
            );
            setSelectedUsers(filtered);
          }}
          labelClassName={styles.categoryLabel}
        />
        <InputField
          type="dropdown"
          label="Practice"
          id="department"
          value={selectedDepartment}
          onChange={(e) => {
            setSelectedDepartment(e.value);
            validateField("department", e.value);
          }}
          options={mapToDropdownOptions(department, {
            label: (i) => i.name,
            value: (i) => i,
          })}
          placeholder="Select"
          className="w-full"
          checkmark
          highlightOnSelect={false}
          labelClassName={styles.categoryLabel}
        />
        <InputField
          type="dropdown"
          label="Entity"
          id="entity"
          value={selectedEntity}
          onChange={(e) => {
            setSelectedEntity(e.value);
            validateField("entity", e.value);
          }}
          options={mapToDropdownOptions(entity, {
            label: (i) => i.name,
            value: (i) => i,
          })}
          placeholder="Select"
          className="w-full"
          checkmark
          highlightOnSelect={false}
          labelClassName={styles.categoryLabel}
        />
        <InputField
          type="input-textarea"
          label="Description"
          id="description"
          placeholder="Enter"
          autoResize
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full"
        />
      </div>
      <div className={styles.attachmentField}>
        <label className={styles.label}>Attachments</label>

        <div className={styles.fileInputWrapper}>
          <label className={styles.uploadDropzone}>
            <span className={styles.uploadIcon}>
              <i className="fa-solid fa-cloud-arrow-up" aria-hidden="true" />
            </span>
            <span className={styles.uploadPrompt}>
              <span className={styles.plusSign}>+</span>
              <span className={styles.uploadText}>Choose file</span>
            </span>
            <span className={styles.supportedText}>
              Choose one or more files to attach
            </span>
            <input
              type="file"
              multiple
              className={styles.hiddenInput}
              onChange={(e) => {
                const selectedFiles = Array.from(e.target.files || []);
                setFiles((currentFiles) => {
                  const additions = selectedFiles.filter(
                    (file, index) =>
                      !currentFiles.some(
                        (currentFile) =>
                          currentFile.name === file.name &&
                          currentFile.size === file.size &&
                          currentFile.lastModified === file.lastModified,
                      ) &&
                      !selectedFiles
                        .slice(0, index)
                        .some(
                          (previousFile) =>
                            previousFile.name === file.name &&
                            previousFile.size === file.size &&
                            previousFile.lastModified === file.lastModified,
                        ),
                  );
                  return [...currentFiles, ...additions];
                });
                e.target.value = "";
              }}
            />
          </label>

          <div className={styles.selectedSection}>
            <h4 className={styles.selectedFilesTitle}>
              Selected Files ({files.length})
            </h4>
            {files.length > 0 ? (
              <div className={styles.selectedFilesList}>
                {files.map((file, index) => (
                  <div
                    className={styles.selectedFileRow}
                    key={`${file.name}-${index}`}
                  >
                    <i
                      className={`fa-solid fa-file ${styles.selectedFileIcon}`}
                      aria-hidden="true"
                    />
                    <span className={styles.selectedFileName}>{file.name}</span>
                    <button
                      type="button"
                      className={styles.removeFileButton}
                      onClick={() =>
                        setFiles((currentFiles) =>
                          currentFiles.filter(
                            (_, fileIndex) => fileIndex !== index,
                          ),
                        )
                      }
                      aria-label={`Remove ${file.name}`}
                    >
                      <i className="fa-solid fa-xmark" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.noFiles}>No file chosen</div>
            )}
          </div>
        </div>
      </div>

      <div className={styles.buttonsContainer}>
        <Button
          className={styles.cancelButton}
          label="Cancel"
          onClick={onClose}
          //onClick={() => onOpenCeoRejectionPopup(selectedManPowerItem)}
          //onClick={handleReject}
        />
        <Button
          className={styles.submitButton}
          label="Submit"
          onClick={() => {
            if (!validateBeforeConfirm()) return;
            setShowConfirm(true);
          }}
        />
      </div>
      {showConfirm && (
        <div className={styles.confirmOverlay}>
          <div className={styles.confirmBox}>
            <p>Confirm</p>
            <p>Are you sure you want to proceed with submitting the request?</p>

            <div className={styles.confirmButtons}>
              <Button label="No" onClick={() => setShowConfirm(false)} />
              <Button
                label="Yes"
                onClick={submitRequest}
                disabled={isSubmitting}
                className={styles.submitButton}
              />
            </div>
          </div>
        </div>
      )}
      <SideModal
        title={
          popupMode === "ADD"
            ? popupType === "VENDOR"
              ? "Add Vendor"
              : "Add Freelancer"
            : popupType === "VENDOR"
              ? "View Vendor"
              : "View Freelancer"
        }
        visible={showPopup}
        onHide={() => setShowPopup(false)}
        size="lg"
        animate
      >
        {/* VENDOR */}
        {popupType === "VENDOR" && (
          <AddVendor
            context={context}
            onClose={() => setShowPopup(false)}
            fetchVendorsDetails={refreshVendors}
            selectedVendor={
              popupMode === "VIEW" ? selectedVendorForPopup : null
            }
            mode={popupMode}
            setVendorMode={() => {}}
            onAddNewVendorClick={() => {}}
            vendorData={vendors}
          />
        )}

        {/* FREELANCER */}
        {popupType === "FREELANCER" && (
          <AddFreelancer
            context={context}
            onClose={() => setShowPopup(false)}
            fetchFreelancersDetails={refreshFreelancers}
            selectedFreelancer={
              popupMode === "VIEW" ? selectedFreelancerForPopup : null
            }
            mode={popupMode}
            setFreelancerMode={() => {}}
            onAddNewFreelancerClick={() => {}}
            freelancerData={freelancers}
          />
        )}
      </SideModal>
      {showCategoryModal && (
        <div className={styles.confirmOverlay}>
          <div className={styles.confirmBox}>
            <p className={styles.ctgryHeaderLbl}>Add Category</p>
            <div className={styles.ctgryCon}>
              <InputField
                type="input-text"
                label="Category Name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Enter category name"
                labelClassName={styles.categoryLabel}
              />
            </div>
            <div className={styles.ctgryCon}>
              <InputField
                type="input-text"
                label="Sub Category"
                value={newSubCategoryName}
                onChange={(e) => setNewSubCategoryName(e.target.value)}
                placeholder="Enter sub category"
              />
            </div>

            <div className={styles.confirmButtons}>
              <Button
                label="Cancel"
                onClick={() => {
                  setShowCategoryModal(false);
                  setNewCategoryName("");
                  setNewSubCategoryName("");
                }}
                className={styles.cancelButton}
              />
              <Button
                label="Submit"
                onClick={handleAddCategory}
                className={styles.submitButton}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default AddRequest;
