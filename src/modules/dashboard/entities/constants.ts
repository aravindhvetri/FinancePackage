export const DASHBOARD_TABS = [
  { id: 1, label: "All Request" },
  { id: 2, label: "Scheduled Request" },
  { id: 3, label: "Completed Payment" },
  { id: 4, label: "Pending Approval" },
  { id: 5, label: "My Request" },
];

export const SHORT_MONTHS = [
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

export const TYPE_OF_SERVICE_OPTIONS = [
  { Name: "Goods", Id: null },
  { Name: "Services", Id: null },
];

export const MANDATORY_SUB_CATEGORY_LIST = [
  "Freelancer Payment",
  "Vendor Payments",
  "Employee benefits",
  "Reimbursement",
  "EB bills",
  "Telecommunication and internet Expenses",
  "Rent",
  "Group health insurance",
  "Transfer of funds-miscellaneous",
];

// Categories whose sub-category field does not use the RequestForSubcategory list.
export const FIXED_SUB_CATEGORY_LIST = [
  "Freelancer Payment",
  "Vendor Payments",
  "Transfer of funds-miscellaneous",
  "Labour Welfare Fund",
];

// Categories that only need a vendor, picked in the Payment To field.
export const PAYEE_ONLY_LIST = [
  "Transfer of funds-miscellaneous",
  "Labour Welfare Fund",
];

export const MARRIAGE_GIFT = "Marriage Gift";
export const MARRIAGE_GIFT_AMOUNT = "50000";
