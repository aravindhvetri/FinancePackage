import { IRequestFormValues } from "../entities/types";

const VENDOR_REQUIRED_LIST = [
  "Vendor Payments",
  "Transfer of funds-miscellaneous",
  "Labour Welfare Fund",
  "Group health insurance",
  "Rent",
];

const SUB_CATEGORY_LIST = [
  "Employee benefits",
  "Reimbursement",
  "EB bills",
  "Telecommunication and internet Expenses",
  "Group health insurance",
  "Rent",
];

const MONTH_YEAR_LIST = [
  "Salary",
  "PF",
  "ESI",
  "Professional tax",
  "GST",
  "TDS",
];

const DESCRIPTION_LIST = ["License", "Other", "Certification Reimbursement"];

// Returns the message for the first missing mandatory field, or null when
// complete. Shared by Add New Request and Request Info update.
export const getRequestFormError = (
  values: IRequestFormValues,
): string | null => {
  const { category } = values;

  if (!category) return "Please Select Category";

  const isServiceCategory =
    category === "Freelancer Payment" || category === "Vendor Payments";
  if (isServiceCategory && !values.typeOfService) {
    return "Please Select Sub-Category";
  }

  if (category === "Freelancer Payment" && !values.freelancer) {
    return "Please Select Freelancer Name";
  }

  if (SUB_CATEGORY_LIST.includes(category) && !values.subCategory) {
    return "Please Select Sub-Category";
  }

  if (VENDOR_REQUIRED_LIST.includes(category) && !values.vendor) {
    return "Please Select Vendor Name";
  }

  if (MONTH_YEAR_LIST.includes(category) && (!values.month || !values.year)) {
    return "Please Select Month and Year";
  }

  if (DESCRIPTION_LIST.includes(category) && !values.description.trim()) {
    return "Please enter Description";
  }

  if (!(Number(values.amount) > 0)) return "Please enter amount to request";

  if (values.invoiceApplicable && !values.invoiceNumber.trim()) {
    return "Please enter Invoice Number";
  }

  if (!values.hasSpentBy) return "Please select Spent By";

  if (!values.department) return "Please select Practice";

  if (!values.entity) return "Please select Entity";

  return null;
};
