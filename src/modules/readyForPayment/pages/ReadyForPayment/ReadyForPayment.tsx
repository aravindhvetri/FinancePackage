/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "./ReadyForPayment.module.scss";
import CustomTable from "../../../../shared/components/CustomTable/CustomTable";
import CustomButton from "../../../../shared/components/CustomButton/CustomButton";
import { mapToDropdownOptions } from "../../../../shared/utils/DropdownUtils";
import CustomDropdown from "../../../../shared/components/CustomDropdown/CustomDropdown";
import CustomCalendar from "../../../../shared/components/CustomCalendar/CustomCalendar";
import CustomInput from "../../../../shared/components/CustomInput/CustomInput";
import CustomTextarea from "../../../../shared/components/CustomTextarea/CustomTextarea";
import GlobalLoader from "../../../../shared/components/GlobalLoader/GlobalLoader";
import useReadyForPayment from "../../hooks/useReadyForPayment";
import { IReadyForPaymentProps } from "../../entities/types";
import { getReadyForPaymentTableColumns } from "../../components/ReadyForPaymentTableColumns";

// ReadyForPayment page.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function ReadyForPayment(props: IReadyForPaymentProps) {
  const state = useReadyForPayment(props);
  const {
    readyForPaymentDataLoading,
    showProceedPopup,
    setShowProceedPopup,
    paymentDate,
    setPaymentDate,
    reference,
    setReference,
    remarks,
    setRemarks,
    accounts,
    selectedAccount,
    setSelectedAccount,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    searchText,
    setSearchText,
    filteredData,
    refreshTable,
    isSelectedAll,
    handleSelectAll,
    showProceed,
    closeProceedPopup,
    onConfirmPayment,
    categoryOptions,
    exportToExcel,
    formatTotal,
  } = state;
  const { columns } = getReadyForPaymentTableColumns(props, state);

  return (
    <div className={styles.container}>
      <section className={styles.paymentHeader}>
        <h1 className={styles.pageTitle}>Ready For Payment</h1>
        <div className={styles.headerActions}>
          {showProceed && (
            <button
              type="button"
              className={styles.proceedButton}
              onClick={() => setShowProceedPopup(true)}
            >
              <i className="fa-solid fa-check" />
              <span>Proceed</span>
            </button>
          )}
          {filteredData.length > 0 && (
            <button
              type="button"
              className={styles.exportButton}
              onClick={exportToExcel}
            >
              <i className="fa-solid fa-file-excel" />
              <span>Export Excel</span>
            </button>
          )}
        </div>
      </section>

      <section className={styles.paymentPanel}>
        <div className={styles.filterRow}>
          <div className={styles.selectAllBox}>
            <input
              type="checkbox"
              checked={isSelectedAll(filteredData)}
              onChange={handleSelectAll}
            />
            <span className={styles.selectAllText}>Select All</span>
          </div>

          <CustomDropdown
            label=""
            id="categoryFilter"
            value={selectedCategoryFilter}
            onChange={(e) => setSelectedCategoryFilter(e.value)}
            options={[
              { label: "All", value: "All" },
              ...categoryOptions.map((cat) => ({
                label: cat,
                value: cat,
              })),
            ]}
            className={styles.filterDropdown}
          />
          <div className={styles.filterActions}>
            <div className={styles.searchBox}>
              <input
                type="text"
                placeholder="Search..."
                className={styles.searchInput}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              <i className="fa-solid fa-magnifying-glass" />
            </div>
            <button
              type="button"
              className={styles.filterResetBtn}
              onClick={refreshTable}
              aria-label="Refresh ready for payment requests"
            >
              <i className="fa-solid fa-arrow-rotate-right" />
            </button>
          </div>
        </div>

        <div className={styles.content}>
          {readyForPaymentDataLoading ? (
            <GlobalLoader
              className={styles.loaderWrapper}
              imageClassName={styles.loaderImage}
            />
          ) : (
            <CustomTable
              value={filteredData}
              dataKey={"Id"}
              loading={readyForPaymentDataLoading}
              paginator
              rows={10}
              emptyMessage="No data available"
              columns={columns}
            />
          )}
          <div className={styles.summaryContainer}>
            <div className={styles.summaryItem}>
              <span className={styles.totalhdr}>Total Taxable:</span>
              <strong className={styles.totalvlue}>
                {formatTotal("taxable")}
              </strong>
            </div>

            <div className={styles.summaryItem}>
              <span className={styles.totalhdr}>Total GST:</span>
              <strong className={styles.totalvlue}>
                {formatTotal("gst")}
              </strong>
            </div>

            <div className={styles.summaryItem}>
              <span className={styles.totalhdr}>Total Invoice:</span>
              <strong className={styles.totalvlue}>
                {formatTotal("invoice")}
              </strong>
            </div>

            <div className={styles.summaryItem}>
              <span className={styles.totalhdr}>Total TDS:</span>
              <strong className={styles.totalvlue}>
                {formatTotal("tds")}
              </strong>
            </div>

            <div className={styles.summaryItem}>
              <span className={styles.totalhdr}>Total Advance:</span>
              <strong className={styles.totalvlue}>
                {formatTotal("advance")}
              </strong>
            </div>

            <div className={styles.summaryItem}>
              <span className={styles.totalhdr}>Total Payable:</span>
              <strong className={styles.totalvlue}>
                {formatTotal("payable")}
              </strong>
            </div>
          </div>
        </div>
      </section>
      {showProceedPopup && (
        <div className={styles.confirmOverlay}>
          <div
            className={styles.confirmBox}
            role="dialog"
            aria-modal="true"
            aria-labelledby="proceed-dialog-title"
          >
            <div className={styles.proceedHeader}>
              <div className={styles.proceedHeading}>
                <span className={styles.proceedIcon}>
                  <i className="fa-solid fa-money-bill-transfer" />
                </span>
                <h2 className={styles.title} id="proceed-dialog-title">
                  Proceed
                </h2>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                aria-label="Close proceed dialog"
                onClick={closeProceedPopup}
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </div>
            <div className={styles.formContainer}>
              <div className={styles.proceedDateField}>
                <CustomCalendar
                  label="Date"
                  id="paymentDate"
                  value={paymentDate}
                  placeholder="Select date"
                  onChange={(e) => setPaymentDate(e.value as Date)}
                  labelClassName={styles.categoryLabel}
                  className={styles.proceedControl}
                  inputAreaClassName={styles.proceedInputArea}
                />
                <i
                  className={`fa-regular fa-calendar-days ${styles.proceedFieldIcon}`}
                  aria-hidden="true"
                />
              </div>

              <div className={styles.proceedAccountField}>
                <CustomDropdown
                  label="Account"
                  id="account"
                  value={selectedAccount}
                  onChange={(e) => setSelectedAccount(e.value)}
                  options={mapToDropdownOptions(accounts, {
                    label: (a) => a.code,
                    value: (a) => a,
                  })}
                  placeholder="Select Account"
                  labelClassName={styles.categoryLabel}
                  className={styles.proceedControl}
                  inputAreaClassName={styles.proceedInputArea}
                />
                <i
                  className={`fa-regular fa-credit-card ${styles.proceedFieldIcon}`}
                  aria-hidden="true"
                />
              </div>

              <div className={styles.proceedReferenceField}>
                <CustomInput
                  label="Reference"
                  id="reference"
                  placeholder="Enter reference"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  labelClassName={styles.proceedLabel}
                  className={styles.proceedControl}
                  inputAreaClassName={styles.proceedInputArea}
                />
                <i
                  className={`fa-regular fa-pen-to-square ${styles.proceedFieldIcon}`}
                  aria-hidden="true"
                />
              </div>

              <div className={styles.proceedRemarksField}>
                <CustomTextarea
                  label="Remarks"
                  id="remarks"
                  placeholder="Enter remarks"
                  value={remarks}
                  rows={3}
                  autoResize={false}
                  onChange={(e) => setRemarks(e.target.value)}
                  labelClassName={styles.proceedLabel}
                  className={styles.proceedControl}
                  inputAreaClassName={styles.proceedInputArea}
                />
              </div>
            </div>

            <div className={styles.confirmButtons}>
              <CustomButton
                label="Cancel"
                onClick={closeProceedPopup}
                className={styles.cnlBtn}
              />
              <CustomButton
                label="Proceed & Submit"
                icon="pi pi-check"
                onClick={onConfirmPayment}
                className={styles.sbtBtn}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReadyForPayment;
