/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "./RequestDetails.module.scss";
import RequestInfo from "../RequestInfo/RequestInfo";
import RequestApprovals from "../RequestApprovals/RequestApprovals";
import RequestPayments from "../RequestPayments/RequestPayments";
import RequestAttachments from "../RequestAttachments/RequestAttachments";
import CustomDialog from "../../../../../shared/components/CustomDialog/CustomDialog";
import CustomTable from "../../../../../shared/components/CustomTable/CustomTable";
import CustomButton from "../../../../../shared/components/CustomButton/CustomButton";
import useRequestDetails from "../../../hooks/requestDetails/useRequestDetails";
import { IRequestDetailsProps } from "../../../entities/types";
import { formatCurrency } from "../../../../../shared/utils/CommonUtils";

// RequestDetails view.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function RequestDetails(props: IRequestDetailsProps) {
  const { context, selectedRow, allRequestPayments, mode, onClose, refreshDashboard } = props;
  const {
    activeEditTab,
    setActiveEditTab,
    isEditing,
    setIsEditing,
    formResetKey,
    handleCancelEdit,
    showHistoryPopup,
    setShowHistoryPopup,
    showDeleteConfirm,
    setShowDeleteConfirm,
    editTabs,
    canModifyRequest,
    approvalHistoryTableData,
    handleDeleteRequest,
    handleCloneRequest,
  } = useRequestDetails(props);

  return (
    <div className={styles.container}>
      <div className={styles.headerRow}>
        <div className={styles.editTabs}>
          {editTabs.map((tab) => (
            <div
              key={tab.id}
              className={`${styles.editTab} ${
                activeEditTab === tab.id ? styles.activeEditTab : ""
              }`}
              onClick={() => setActiveEditTab(tab.id)}
            >
              {tab.label}
            </div>
          ))}
        </div>
        <div className={styles.reqEditBtnCon}>
          {mode === "VIEW" && (
            <>
              <button
                className={styles.reqEditBtn}
                onClick={() => handleCloneRequest()}
              >
                <i className="fa-solid fa-clone" />
              </button>

              {canModifyRequest && (
                <>
                  {activeEditTab === 0 && (
                    <button
                      className={styles.reqEditBtn}
                      title={isEditing ? "View" : "Edit"}
                      onClick={
                        isEditing ? handleCancelEdit : () => setIsEditing(true)
                      }
                    >
                      <i
                        className={
                          isEditing
                            ? "fa-solid fa-eye"
                            : "fa-solid fa-pen-to-square"
                        }
                      />
                    </button>
                  )}

                  <button
                    className={styles.reqEditBtn}
                    onClick={() => setShowDeleteConfirm(true)}
                  >
                    <i className="fa-solid fa-trash" />
                  </button>
                </>
              )}
            </>
          )}

          {/* clock icon always visible */}
          <button
            className={styles.reqEditBtn}
            onClick={() => setShowHistoryPopup(true)}
          >
            <i className="fa-solid fa-clock" />
          </button>
        </div>
      </div>
      <div>
        {activeEditTab === 0 && (
          <RequestInfo
            key={formResetKey}
            context={context}
            selectedRow={selectedRow}
            mode={mode}
            isEditing={isEditing}
            setIsEditing={setIsEditing}
            onClose={onClose}
            refreshData={refreshDashboard}
          />
        )}
        {activeEditTab === 1 && (
          <RequestAttachments requestId={selectedRow?.RequestID} />
        )}
        {activeEditTab === 2 && (
          <RequestApprovals
            context={context}
            selectedRow={selectedRow}
          />
        )}
        {activeEditTab === 3 && (
          <RequestPayments
            context={context}
            selectedRow={selectedRow}
            allRequestPayments={allRequestPayments}
          />
        )}
      </div>
      <CustomDialog
        title="Approval History"
        visible={showHistoryPopup}
        onHide={() => setShowHistoryPopup(false)}
        size="md"
        animate
      >
        <CustomTable
          value={approvalHistoryTableData}
          dataKey={"Id"}
          loading={false}
          paginator
          rows={10}
          emptyMessage="No history available"
          columns={[
            {
              field: "Name",
              header: "Name",
            },
            {
              field: "Position",
              header: "Position",
            },
            {
              field: "Status",
              header: "Status",
            },
            {
              field: "Amount",
              header: "Amount",
              body: (rowData: any) =>
                rowData.Amount
                  ? formatCurrency(rowData.Amount, selectedRow?.PaymentCurrency)
                  : rowData.Amount,
            },
            {
              field: "Reason",
              header: "Reason",
            },
            {
              field: "Date",
              header: "Date",
            },
          ]}
        />
      </CustomDialog>

      <CustomDialog
        title="Delete Request"
        visible={showDeleteConfirm}
        onHide={() => setShowDeleteConfirm(false)}
        size="sm"
        fixedHeight={false}
        animate
      >
        <div className={styles.confirmMsg}>
          Are you sure to delete the Request ?
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "10px",
            marginTop: "20px",
          }}
        >
          <CustomButton
            label="No"
            className={styles.cancelButton}
            onClick={() => setShowDeleteConfirm(false)}
          />
          <CustomButton
            label="Yes"
            className={styles.submitButton}
            onClick={handleDeleteRequest}
          />
        </div>
      </CustomDialog>
    </div>
  );
}

export default RequestDetails;
