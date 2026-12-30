/* eslint-disable @typescript-eslint/no-namespace */
import type { INavItem, IPaginatorInfo } from "../types/Types";

export namespace constants {
  /* ===== SharePoint lists and libraries ===== */

  export const ListName = {
    PaymentRequestDetails: "PaymentRequestDetails",
    RequestPaymentDetails: "RequestPaymentDetails",
    ProjectTags: "ProjectTags",
    AttachmentsDetailsNew: "AttachmentsDetailsNew",
    RequestForMainCategory: "RequestForMainCategory",
    RequestForSubcategory: "RequestForSubcategory",
    VendorDetails: "VendorDetails",
    FreelancerPaymentFor: "FreelancerPaymentFor",
    CurrencyConfig: "CurrencyConfig",
  } as const;

  /* ===== Currency ===== */
  export const DefaultCurrency = {
    Title: "INR",
    Symbol: "₹",
  } as const;

  /* ===== Status values ===== */
  export const RequestStatus = {
    Inprogress: "Inprogress",
    Approved: "Approved",
    Rejected: "Rejected",
  } as const;

  export const PaymentProcess = {
    Inprogress: "Inprogress",
    Completed: "Completed",
  } as const;

  export const FinanceTeamAction = {
    ProceedPayment: "Proceed Payment",
    SchedulePayment: "Schedule Payment",
    OnHold: "On Hold",
    CancelPayment: "Cancel Payment",
  } as const;

  /* ===== Attachment uploader positions ===== */
  export const UploaderPosition = {
    CEO: "CEO",
    Finance: "Finance",
    Manager: "Manager",
    Employee: "Employee",
  } as const;

  /* ===== Roles and module access ===== */
  export const ModuleRoles = {
    FinanceTeam: "FinanceTeam",
  } as const;

  export const ModuleKeys = {
    Dashboard: "dashboard",
    Vendor: "vendor",
    Freelancer: "freelancer",
    ReadyForPayment: "ready_for_payment",
    PaymentHistory: "payment_history",
  } as const;

  export type ModuleKeyType = (typeof ModuleKeys)[keyof typeof ModuleKeys];

  export const ModuleAccessMap: Record<ModuleKeyType, string[]> = {
    [ModuleKeys.Dashboard]: [ModuleRoles.FinanceTeam],
    [ModuleKeys.Vendor]: [ModuleRoles.FinanceTeam],
    [ModuleKeys.Freelancer]: [ModuleRoles.FinanceTeam],
    [ModuleKeys.ReadyForPayment]: [ModuleRoles.FinanceTeam],
    [ModuleKeys.PaymentHistory]: [ModuleRoles.FinanceTeam],
  };

  export const RoutePaths = {
    Dashboard: "/dashboard",
    Vendor: "/vendor",
    Freelancer: "/freelancer",
    ReadyForPayment: "/ready_for_payment",
    PaymentHistory: "/payment_history",
    PayeePaymentHistory: "payment_history",
  } as const;

  export const FinanceTeamNavItems: INavItem[] = [
    {
      key: ModuleKeys.Dashboard,
      label: "Dashboard",
      path: RoutePaths.Dashboard,
      activePaths: [RoutePaths.Dashboard],
      icon: "fa-solid fa-table-cells-large",
    },
    {
      key: ModuleKeys.Vendor,
      label: "Vendor",
      path: RoutePaths.Vendor,
      activePaths: [RoutePaths.Vendor],
      icon: "fa-solid fa-users",
    },
    {
      key: ModuleKeys.Freelancer,
      label: "Freelancer",
      path: RoutePaths.Freelancer,
      activePaths: [RoutePaths.Freelancer],
      icon: "fa-solid fa-briefcase",
    },
    {
      key: ModuleKeys.ReadyForPayment,
      label: "Ready For Payment",
      path: RoutePaths.ReadyForPayment,
      activePaths: [RoutePaths.ReadyForPayment],
      icon: "fa-regular fa-credit-card",
    },
    {
      key: ModuleKeys.PaymentHistory,
      label: "Payment History",
      path: RoutePaths.PaymentHistory,
      activePaths: [RoutePaths.PaymentHistory],
      icon: "fa-regular fa-clock",
    },
  ];

  /* ===== Defaults ===== */
  export const DefaultPaginatorRows: IPaginatorInfo = {
    startRow: 0,
    rowsCount: 10,
  };

  export const MonthOptions = [
    { label: "January", value: 1 },
    { label: "February", value: 2 },
    { label: "March", value: 3 },
    { label: "April", value: 4 },
    { label: "May", value: 5 },
    { label: "June", value: 6 },
    { label: "July", value: 7 },
    { label: "August", value: 8 },
    { label: "September", value: 9 },
    { label: "October", value: 10 },
    { label: "November", value: 11 },
    { label: "December", value: 12 },
  ];
}
