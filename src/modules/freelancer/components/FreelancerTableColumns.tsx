/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "../pages/Freelancer/Freelancer.module.scss";
import {
  ICommonPageProps,
  IFreelancerData,
  ColumnConfig,
} from "../../../types/Types";
import ActionButtons from "../../../shared/components/ActionButtons/ActionButtons";
import CustomToggle from "../../../shared/components/CustomToggle/CustomToggle";
import classNames from "classnames";
import useFreelancer from "../hooks/useFreelancer";

// Builds the Freelancer table columns.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export const getFreelancerTableColumns = (
  _props: ICommonPageProps,
  {
    onOpenPaymentHistory,
    setFreelancerMode,
    setSelectedFreelancer,
    setShowFreelancerModal,
    onToggleChange,
  }: ReturnType<typeof useFreelancer>,
) => {
  const rowActions = (rowData: IFreelancerData) => {
    return (
      <ActionButtons
        buttons={[
          {
            variants: ["icon", "transparent"],
            icon: "pi pi-eye",
            tooltip: "View",
            tooltipOptions: { position: "top" },
            onClick: () => {
              setSelectedFreelancer(rowData);
              setFreelancerMode("VIEW");
              setShowFreelancerModal(true);
            },
          },
          {
            variants: ["icon", "transparent"],
            icon: "pi pi-history",
            tooltip: "History",
            tooltipOptions: { position: "top" },
            onClick: () => onOpenPaymentHistory("freelancer", rowData.Id),
          },
        ]}
      />
    );
  };

  const rowActiveStatus = (rowData: IFreelancerData) => {
    return (
      <CustomToggle
        checked={rowData.ActiveStatus}
        onChange={(e) => onToggleChange(rowData, e.value)}
        onLabel="On"
        offLabel="Off"
        className={classNames(styles.toggleButton, {
          [styles.active]: rowData.ActiveStatus === true,
          [styles.inActive]: !rowData.ActiveStatus,
        })}
      />
    );
  };

  const ellipsisTemplate = (
    value?: string,
    maxWidth: string = "120px",
    cellClassName?: string,
  ) => (
    <span
      className={`${styles.ellipsisCell}${
        cellClassName ? ` ${cellClassName}` : ""
      }`}
      style={{ maxWidth }}
      title={value || ""}
    >
      {value || "-"}
    </span>
  );

  const columns: ColumnConfig[] = [
                {
                  field: "FreelancerID",
                  header: "Freelancer Id",
                  style: { minWidth: "105px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.FreelancerID,
                      "100px",
                      styles.primaryCell,
                    ),
                },
                {
                  field: "FreelancerName",
                  header: "Freelancer Name",
                  style: { minWidth: "160px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.FreelancerName,
                      "140px",
                      styles.primaryCell,
                    ),
                },
                {
                  field: "TypeOfservice",
                  header: "Types of Service",
                  style: { minWidth: "140px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.TypeOfservice,
                      "120px",
                      styles.secondaryCell,
                    ),
                },
                {
                  field: "ActiveStatus",
                  header: "Active Status",
                  style: { minWidth: "120px" },
                  body: (rowData) => rowActiveStatus(rowData),
                },
                {
                  field: "GSTNumber",
                  header: "GST freelancer",
                  style: { minWidth: "120px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.GSTNumber || "-",
                      "100px",
                      styles.secondaryCell,
                    ),
                },
                {
                  field: "MobileNumberf",
                  header: "Mobile No",
                  style: { minWidth: "130px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.MobileNumberf || "-",
                      "110px",
                      styles.secondaryCell,
                    ),
                },
                {
                  field: "EmailID",
                  header: "Email Id",
                  style: { minWidth: "180px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.EmailID || "-",
                      "160px",
                      styles.secondaryCell,
                    ),
                },
                {
                  field: "BankName",
                  header: "Bank Name",
                  style: { minWidth: "140px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.BankName || "-",
                      "120px",
                      styles.secondaryCell,
                    ),
                },

                {
                  field: "AccountNumber",
                  header: "Account Number",
                  style: { minWidth: "150px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.AccountNumber || "-",
                      "130px",
                      styles.secondaryCell,
                    ),
                },
                {
                  field: "IFSCCode",
                  header: "IFSC Code",
                  style: { minWidth: "100px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.IFSCCode || "-",
                      "85px",
                      styles.secondaryCell,
                    ),
                },
                {
                  field: "Actions",
                  header: "Actions",
                  style: { minWidth: "90px" },
                  body: (rowData) => rowActions(rowData),
                },
              ];

  return { columns };
};
