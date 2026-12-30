/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import { HISTORY_START_YEAR } from "../../entities/constants";
import styles from "./PaymentHistory.module.scss";
import CustomTable from "../../../../shared/components/CustomTable/CustomTable";
import GlobalLoader from "../../../../shared/components/GlobalLoader/GlobalLoader";
import CustomDropdown from "../../../../shared/components/CustomDropdown/CustomDropdown";
import usePaymentHistory from "../../hooks/usePaymentHistory";
import { IPaymentHistoryProps } from "../../entities/types";
import { getPaymentHistoryTableColumns } from "../../components/PaymentHistoryTableColumns";

// PaymentHistory page.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function PaymentHistory(props: IPaymentHistoryProps) {
  const state = usePaymentHistory(props);
  const {
    mergedData,
    loading,
    today,
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    setSelectedYear,
    searchText,
    setSearchText,
    expandedRows,
    setExpandedRows,
    monthOptions,
    exportToExcel,
    handleRefresh,
  } = state;
  const { columns, rowExpansionTemplate } = getPaymentHistoryTableColumns(props, state);

  return (
    <div className={styles.container}>
      <section className={styles.paymentHeader}>
        <h1 className={styles.pageTitle}>Payment History</h1>
        {mergedData.length > 0 && (
          <button
            type="button"
            className={styles.exportButton}
            onClick={exportToExcel}
          >
            <i className="fa-solid fa-file-excel" />
            <span>Export Excel</span>
          </button>
        )}
      </section>

      <section className={styles.paymentPanel}>
        <div className={styles.filterRow}>
          <div className={styles.filterActions}>
            <CustomDropdown
              id="monthFilter"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(Number(e.target.value))}
              options={monthOptions}
              placeholder="All Months"
              className={styles.filterDropdownOptions}
            />

            <CustomDropdown
              id="yearFilter"
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              options={[
                ...Array.from(
                  { length: today.getFullYear() - HISTORY_START_YEAR + 1 },
                  (_, i) => ({
                    label: String(HISTORY_START_YEAR + i),
                    value: HISTORY_START_YEAR + i,
                  }),
                ),
              ]}
              //placeholder="All Years"
              className={styles.filterDropdownOptions}
            />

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
              className={styles.refreshButton}
              onClick={handleRefresh}
              aria-label="Refresh payment history"
            >
              <i className="fa-solid fa-arrow-rotate-right" />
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
              value={mergedData}
              className={styles.completedPaymentTable}
              expandedRows={expandedRows}
              onRowToggle={(e) => {
                setExpandedRows(e.data);
                console.log("Expanded row data: ", e.data);
              }}
              rowExpansionTemplate={rowExpansionTemplate}
              dataKey="Id"
              //dataKey={"reqId"}
              loading={loading}
              paginator
              rows={10}
              emptyMessage="No data available for this month"
              columns={columns}
            />
          )}
        </div>
      </section>
    </div>
  );
}

export default PaymentHistory;
