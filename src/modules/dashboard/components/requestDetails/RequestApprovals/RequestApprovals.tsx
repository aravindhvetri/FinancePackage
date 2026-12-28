/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "./RequestApprovals.module.scss";
import useRequestApprovals from "../../../hooks/requestDetails/useRequestApprovals";
import { IRequestApprovalsProps } from "../../../entities/types";
import { getCurrencySymbol } from "../../../../../shared/utils/CommonUtils";

// RequestApprovals view.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function RequestApprovals(props: IRequestApprovalsProps) {
  const {
    showPaymentActionTables,
    setShowPaymentActionTables,
    managerApprovalDate,
    managerApprovedAmount,
    managerApprovedBy,
    managerComments,
    ceoApprovalDate,
    ceoApprovedAmount,
    ceoApprovedBy,
    ceoComments,
    showPaymentAction,
  } = useRequestApprovals(props);
  const symbol = getCurrencySymbol(props.selectedRow?.PaymentCurrency);

  return (
    <div className={styles.approvalSection}>
      {showPaymentAction && (
        <h5
          className={styles.paymentActionBtn}
          onClick={() => setShowPaymentActionTables((prev) => !prev)}
        >
          {" "}
          Payment Action {showPaymentActionTables ? "▲" : "▼"}
        </h5>
      )}
      <div>
        <div className={styles.sectionTitle}>Manager Approval</div>

        <div className={styles.formGrid}>
          <label>Date</label>
          <input type="text" value={managerApprovalDate} readOnly />

          <label>Approved amount</label>
          <input
            type="text"
            value={`${symbol} ${Number(managerApprovedAmount).toFixed(2)}`}
          />

          <label>Approved by</label>
          <input type="text" value={managerApprovedBy} readOnly />

          <label>Comments</label>
          <textarea rows={4} value={managerComments} />
        </div>
      </div>
      <div className={styles.ceoApprovalSection}>
        <div className={styles.sectionTitle}>CEO Approval</div>

        <div className={styles.formGrid}>
          <label>Date</label>
          <input type="text" value={ceoApprovalDate} readOnly />

          <label>Approved amount</label>
          <input
            type="text"
            value={`${symbol} ${Number(ceoApprovedAmount).toFixed(2)}`}
          />

          <label>Approved by</label>
          <input type="text" value={ceoApprovedBy} readOnly />

          <label>Comments</label>
          <textarea rows={4} value={ceoComments} />
        </div>
      </div>
    </div>
  );
}

export default RequestApprovals;
