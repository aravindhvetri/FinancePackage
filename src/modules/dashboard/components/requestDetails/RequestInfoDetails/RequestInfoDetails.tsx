import * as React from "react";
import styles from "./RequestInfoDetails.module.scss";
import DetailsView, {
  IDetailItem,
} from "../../../../../shared/components/DetailsView/DetailsView";
import { formatCurrency } from "../../../../../shared/utils/CommonUtils";
import { IPaymentRequestData } from "../../../../../types/Types";

interface IRequestInfoDetailsProps {
  request: IPaymentRequestData | undefined;
  subCategoryLabel: string;
  showSubCategory: boolean;
  showMonthYear: boolean;
  showPaymentTo: boolean;
  canViewPayee: boolean;
  onViewPayee: () => void;
  // Set once the finance process is closed and can no longer be changed.
  processName?: string;
}

// Picks the saved value the edit form shows in its sub category field.
const getSubCategoryValue = (request: any): string | undefined => {
  switch (request?.PaymentType) {
    case "Vendor Payments":
    case "Freelancer Payment":
      return request.TypeOfService;
    case "Transfer of funds-miscellaneous":
    case "Labour Welfare Fund":
      return request.VendorName?.VendorName;
    default:
      return request?.RequestForsubCategory?.Subcategory;
  }
};

// Read-only values of a request, shown whenever it is not being edited.
const RequestInfoDetails: React.FC<IRequestInfoDetailsProps> = ({
  request,
  subCategoryLabel,
  showSubCategory,
  showMonthYear,
  showPaymentTo,
  canViewPayee,
  onViewPayee,
  processName,
}) => {
  const row: any = request;
  const payee =
    row?.PaymentType === "Freelancer Payment"
      ? row?.PaymentFor?.FreelancerName
      : row?.VendorName?.VendorName;

  const items: IDetailItem[] = [
    { label: "Category", value: row?.PaymentType },
    ...(showSubCategory
      ? [{ label: subCategoryLabel, value: getSubCategoryValue(row) }]
      : []),
    ...(showMonthYear
      ? [{ label: "Sub-Category", value: row?.SubcategoryDate }]
      : []),
    ...(showPaymentTo
      ? [
          {
            label: "Payment To",
            value: (
              <span className={styles.payee}>
                {payee || "-"}
                {canViewPayee && (
                  <button
                    type="button"
                    className={styles.viewButton}
                    title="View"
                    aria-label="View payee details"
                    onClick={onViewPayee}
                  >
                    <i className="fa-regular fa-eye" />
                  </button>
                )}
              </span>
            ),
          },
        ]
      : []),
    {
      label: "Amount",
      value: row?.Amount
        ? formatCurrency(row.Amount, row.PaymentCurrency)
        : undefined,
    },
    {
      label: "Invoice Applicable",
      value: row?.InvoiceNotApplicable ? "Yes" : "No",
    },
    { label: "Invoice Number", value: row?.InvoiceNumber },
    { label: "Tag", value: row?.Tags },
    { label: "Spent By", value: row?.SpentBy?.Title },
    { label: "Practice", value: row?.Department },
    { label: "Entity", value: row?.Entity },
    { label: "Description", value: row?.Description },
    ...(processName ? [{ label: "Process", value: processName }] : []),
  ];

  return <DetailsView items={items} />;
};

export default RequestInfoDetails;
