/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import { DASHBOARD_TABS } from "../../entities/constants";
import styles from "./Dashboard.module.scss";
import { IPaymentRequestData, ICommonPageProps } from "../../../../types/Types";
import CustomTable from "../../../../shared/components/CustomTable/CustomTable";
import CustomDialog from "../../../../shared/components/CustomDialog/CustomDialog";
import AddRequest from "../../components/addRequest/AddRequest/AddRequest";
import RequestDetails from "../../components/requestDetails/RequestDetails/RequestDetails";
import GlobalLoader from "../../../../shared/components/GlobalLoader/GlobalLoader";
import CustomDropdown from "../../../../shared/components/CustomDropdown/CustomDropdown";
import useDashboard from "../../hooks/useDashboard";
import { getDashboardTableColumns } from "../../components/DashboardTableColumns";
import useRequestFiles from "../../hooks/useRequestFiles";
import RequestFilesDialog from "../../components/requestFiles/RequestFilesDialog/RequestFilesDialog";

// Dashboard page.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function Dashboard(props: ICommonPageProps) {
  const { context } = props;
  const state = useDashboard(props);
  const {
    selecteStatus,
    selectePaymentType,
    selectedRequestedBy,
    searchText,
    showFlaggedOnly,
    setSelectedStatus,
    setSelectedPaymentType,
    setSelectedRequestedBy,
    setSearchText,
    setShowFlaggedOnly,
    activeTab,
    paymentRequestDataLoading,
    filteredPaymentRequests,
    allRequestPayments,
    showSideModal,
    setShowSideModal,
    modalType,
    editMode,
    selectedRow,
    status,
    paymentType,
    requestedByOptions,
    fetchPaymentRequestData,
    completedDashboardData,
    fetchRequestPaymentData,
    refreshRequestInfoData,
    onAddNewRequestClick,
    onCloneRequestClick,
    onRowClickHandler,
    handleTabChange,
    handleRequestSubmitted,
  } = state;
  const {
    filesRequest,
    requestFiles,
    filesLoading,
    filesFailed,
    openRequestFiles,
    closeRequestFiles,
  } = useRequestFiles();
  const { completedColumns, columns } = getDashboardTableColumns(
    props,
    state,
    openRequestFiles,
  );

  return (
    <div className={styles.container}>
      <section className={styles.dashboardHeader}>
        <div className={styles.dashboardTitleRow}>
          <h1 className={styles.pageTitle}>{DASHBOARD_TABS[activeTab].label}</h1>
          <button
            type="button"
            className={styles.newRequest}
            onClick={onAddNewRequestClick}
          >
            <i className="fa-solid fa-plus" />
            <span>New Request</span>
          </button>
        </div>
      </section>

      <div className={styles.tabs}>
        {DASHBOARD_TABS.map((tab, index) => (
          <button
            type="button"
            key={tab.id}
            className={`${styles.tab} ${
              activeTab === index ? styles.activeTab : ""
            }`}
            onClick={() => handleTabChange(index)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <section className={styles.requestsPanel}>
        <div className={styles.filterRow}>
          {(activeTab === 0 || activeTab === 1) && (
            <div className={styles.flaggedBox}>
              <input
                type="checkbox"
                checked={showFlaggedOnly}
                onChange={(e) => setShowFlaggedOnly(e.target.checked ?? false)}
              />
              <span className={styles.flaggedText}>Flagged</span>
            </div>
          )}

          {(activeTab === 0 || activeTab === 4) && (
            <CustomDropdown
              label=""
              id="status"
              value={selecteStatus}
              onChange={(e) => setSelectedStatus(e.value)}
              options={status.map((item) => ({
                label: item.name,
                value: item,
              }))}
              className={styles.filterDropdown}
              placeholder="Status"
            />
          )}

          <CustomDropdown
            label=""
            id="paymentType"
            value={selectePaymentType}
            onChange={(e) => setSelectedPaymentType(e.value)}
            options={paymentType.map((item) => ({
              label: item.name,
              value: item,
            }))}
            className={styles.filterDropdown}
            placeholder="Category"
          />
          {activeTab !== 4 && (
            <CustomDropdown
              label=""
              id="requestedBy"
              value={selectedRequestedBy}
              onChange={(e) => setSelectedRequestedBy(e.value)}
              options={[
                { label: "All", value: "All" },
                ...requestedByOptions.map((item) => ({
                  label: item.Value,
                  value: item.Mail,
                })),
              ]}
              className={styles.filterDropdown}
              placeholder="Requested by"
            />
          )}
          {/* {activeTab === 0 && (
            <CustomDropdown
              label=""
              id="invoiceFilter"
              value={selectedInvoice}
              onChange={(e) => setSelectedInvoice(e.value)}
              options={[
                { label: "Without invoices", value: "Without invoices" },
                { label: "With invoices", value: "With invoices" },
              ]}
              className={styles.filterDropdown}
              placeholder="Invoice"
            />
          )} */}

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
          <div className={styles.filterActions}>
            <button
              className={styles.filterResetBtn}
              onClick={async () => {
                // reset filters
                setSelectedStatus(null);
                setSelectedPaymentType(null);
                setSelectedRequestedBy(null);
                // setSelectedInvoice(null);
                setSearchText("");
                setShowFlaggedOnly(false);

                // reload data
                await Promise.all([
                  fetchPaymentRequestData(),
                  fetchRequestPaymentData(),
                ]);
              }}
            >
              {" "}
              <i className="fa-solid fa-arrow-rotate-right" />
            </button>
            {/* <button
              type="button"
              className={styles.newRequest}
              onClick={onNewRequestClick}
            >
              <i className="fa-solid fa-plus" />
              <span>New Request</span>
            </button> */}
          </div>
        </div>

        <div className={styles.content}>
          {paymentRequestDataLoading ? (
            <GlobalLoader
              className={styles.loaderWrapper}
              imageClassName={styles.loaderImage}
              message="Loading data..."
            />
          ) : activeTab === 2 ? (
            <CustomTable
              value={completedDashboardData}
              dataKey="Id"
              loading={paymentRequestDataLoading}
              paginator
              rows={10}
              emptyMessage="No data available"
              columns={completedColumns}
            />
          ) : (
            <CustomTable
              value={filteredPaymentRequests}
              dataKey="Id"
              loading={paymentRequestDataLoading}
              paginator
              rows={10}
              onRowClick={(e) =>
                onRowClickHandler(e.data as IPaymentRequestData)
              }
              emptyMessage="No data available"
              columns={columns}
            />
          )}
        </div>
      </section>
      <CustomDialog
        title={modalType === "ADD" ? "Add New Request" : "Request Info"}
        visible={showSideModal}
        onHide={() => setShowSideModal(false)}
        size="lg"
        animate
      >
        {modalType === "ADD" && (
          <AddRequest
            context={context}
            onClose={() => setShowSideModal(false)}
            onAddNewRequestClick={onAddNewRequestClick}
            selectedRow={selectedRow}
            refreshDashboard={handleRequestSubmitted}
          />
        )}

        {modalType === "EDIT" && (
          <RequestDetails
            context={context}
            onClose={() => setShowSideModal(false)}
            selectedRow={selectedRow}
            allRequestPayments={allRequestPayments}
            mode={editMode}
            onCloneRequest={onCloneRequestClick}
            refreshDashboard={refreshRequestInfoData}
          />
        )}
      </CustomDialog>
      <RequestFilesDialog
        visible={!!filesRequest}
        requestId={filesRequest?.RequestID}
        files={requestFiles}
        loading={filesLoading}
        failed={filesFailed}
        onClose={closeRequestFiles}
      />
    </div>
  );
}

export default Dashboard;
