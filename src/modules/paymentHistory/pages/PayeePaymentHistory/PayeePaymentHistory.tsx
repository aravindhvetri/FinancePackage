/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "./PayeePaymentHistory.module.scss";
import CustomTable from "../../../../shared/components/CustomTable/CustomTable";
import GlobalLoader from "../../../../shared/components/GlobalLoader/GlobalLoader";
import CustomDropdown from "../../../../shared/components/CustomDropdown/CustomDropdown";
import CustomInput from "../../../../shared/components/CustomInput/CustomInput";
import usePayeePaymentHistory from "../../hooks/usePayeePaymentHistory";
import { IPayeePaymentHistoryProps } from "../../entities/types";
import { getPayeePaymentHistoryTableColumns } from "../../components/PayeePaymentHistoryTableColumns";

// PayeePaymentHistory page.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function PayeePaymentHistory(props: IPayeePaymentHistoryProps) {
  const state = usePayeePaymentHistory(props);
  const {
    onBack,
    loading,
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    searchText,
    setSearchText,
    monthOptions,
    filteredData,
    yearOptions,
    exportToExcel,
    resetFilters,
  } = state;
  const { columns } = getPayeePaymentHistoryTableColumns(props, state);

  return (
    <div className={styles.container}>
      <section className={styles.paymentHeader}>
        <h1 className={styles.pageTitle}>Payment History</h1>
        <button
          type="button"
          className={styles.exportButton}
          onClick={exportToExcel}
        >
          <i className="fa-solid fa-file-excel" />
          <span>Export Excel</span>
        </button>
      </section>

      <section className={styles.paymentPanel}>
        <div className={styles.filterRow}>
          <button type="button" className={styles.backButton} onClick={onBack}>
            ← Back
          </button>
          <div className={styles.filterControls}>
            <CustomDropdown
              id="monthFilter"
              value={selectedMonth}
              onChange={(e) =>
                setSelectedMonth(e.value ? Number(e.value) : null)
              }
              options={monthOptions}
              placeholder="All Months"
              className={styles.filterDropdownOptions}
            />

            <CustomDropdown
              id="yearFilter"
              value={selectedYear}
              onChange={(e) =>
                setSelectedYear(e.value ? Number(e.value) : null)
              }
              options={yearOptions}
              placeholder="All Years"
              className={styles.filterDropdownOptions}
            />
            <div className={styles.searchBox}>
              <CustomInput
                id="paymentHistorySearch"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search payments"
                className={styles.searchInput}
              />
              <i className="pi pi-search" aria-hidden="true" />
            </div>
            <button
              type="button"
              className={styles.filterResetBtn}
              onClick={resetFilters}
            >
              Reset
            </button>
          </div>
        </div>

        <div className={styles.content}>
          {loading ? (
            <GlobalLoader
              className={styles.loaderWrapper}
              imageClassName={styles.loaderImage}
            />
          ) : (
            <CustomTable
              value={filteredData}
              dataKey={"id"}
              loading={loading}
              paginator
              rows={10}
              emptyMessage="No payment history found"
              columns={columns}
            />
          )}
        </div>
      </section>
    </div>
  );
}

export default PayeePaymentHistory;
