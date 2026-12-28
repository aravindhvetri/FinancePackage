export interface IAddRequestProps {
  context: any;
  onClose: () => void;
  onAddNewRequestClick: () => void;
  selectedRow?: any;
  refreshDashboard: () => Promise<void>;
}

export type ISubCategoryOption = {
  Name: string;
  Id: number;
  MainCategory: string;
};

export interface IAddSubCategoryProps {
  categoryName: string;
  existingSubCategories: ISubCategoryOption[];
  onClose: () => void;
  onSaved: () => Promise<void>;
}

export type IYearOption = {
  Year: number;
};

export interface IFinanceActionProps {
  context: any;
  onClose: () => void;
  onCancel: () => void;
  selectedRow: any;
  action: string | null;
  refreshData: () => void;
}

export interface IOnHoldHistory {
  Reason: string;
  Date: string;
  ID: number;
}

export interface IStopPaymentHistory {
  Reason: string;
  Date: string;
  ID: number;
}

export interface IRequestFormValues {
  category: string | undefined;
  typeOfService: unknown;
  subCategory: unknown;
  vendor: unknown;
  freelancer: unknown;
  month: unknown;
  year: unknown;
  description: string;
  amount: string;
  invoiceApplicable: boolean;
  invoiceNumber: string;
  hasSpentBy: boolean;
  department: unknown;
  entity: unknown;
}

export interface IRequestApprovalsProps {
  context: any;
  selectedRow: any | undefined;
}

export interface IRequestAttachmentsProps {
  requestId: string;
}

export interface IRequestFile {
  Id: number;
  FileLeafRef: string;
  FileRef: string;
  Created: string;
}

export interface IRequestDetailsProps {
  context: any;
  onClose: () => void;
  selectedRow: any | undefined;
  allRequestPayments: any | undefined;
  mode: "PROCEED" | "VIEW";
  onCloneRequest?: (row: any) => void;
  refreshDashboard: () => void;
}

export interface IRequestInfoProps {
  context: any;
  selectedRow: any | undefined;
  mode: "PROCEED" | "VIEW";
  isEditing: boolean;
  onClose: () => void;
  refreshData: () => void;
  setIsEditing: (value: boolean) => void;
}

export interface IRequestPaymentsProps {
  context: any;
  selectedRow: any | undefined;
  allRequestPayments: any | undefined;
}
