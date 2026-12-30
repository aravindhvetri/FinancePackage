/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "../pages/Vendor/Vendor.module.scss";
import {
  ICommonPageProps,
  IVendorData,
  ColumnConfig,
} from "../../../types/Types";
import ActionButtons from "../../../shared/components/ActionButtons/ActionButtons";
import CustomToggle from "../../../shared/components/CustomToggle/CustomToggle";
import classNames from "classnames";
import useVendor from "../hooks/useVendor";

// Builds the Vendor table columns.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export const getVendorTableColumns = (
  _props: ICommonPageProps,
  {
    onOpenPaymentHistory,
    setVendorMode,
    setSelectedVendor,
    setShowVendorModal,
    onToggleChange,
  }: ReturnType<typeof useVendor>,
) => {
  const rowActions = (rowData: IVendorData) => {
    return (
      <ActionButtons
        buttons={[
          {
            variants: ["icon", "transparent"],
            icon: "pi pi-eye",
            tooltip: "View",
            tooltipOptions: { position: "top" },
            onClick: () => {
              setSelectedVendor(rowData);
              setVendorMode("VIEW");
              setShowVendorModal(true);
            },
          },
          {
            variants: ["icon", "transparent"],
            icon: "pi pi-history",
            tooltip: "History",
            tooltipOptions: { position: "top" },
            onClick: () => onOpenPaymentHistory("vendor", rowData.Id),
          },
        ]}
      />
    );
  };

  const rowActiveStatus = (rowData: IVendorData) => {
    return (
      <CustomToggle
        //checked={rowData.ActiveStatus}
        checked={rowData.ActiveStatus === true}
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
                  field: "VendorID",
                  header: "Vendor Id",
                  style: { minWidth: "105px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.VendorID,
                      "100px",
                      styles.primaryCell,
                    ),
                },
                {
                  field: "VendorName",
                  header: "Vendor Name",
                  style: { minWidth: "160px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.VendorName,
                      "160px",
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
                      "130px",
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
                  header: "GST Vendor",
                  style: { minWidth: "120px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.GSTNumber || "-",
                      "125px",
                      styles.secondaryCell,
                    ),
                },
                {
                  field: "MobileNumber",
                  header: "Mobile No",
                  style: { minWidth: "130px" },
                  body: (rowData) =>
                    ellipsisTemplate(
                      rowData.MobileNumber || "-",
                      "125px",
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
                      "185px",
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
                      "135px",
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
                      "145px",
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
                      "95px",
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
