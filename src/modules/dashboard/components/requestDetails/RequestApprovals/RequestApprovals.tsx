/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "./RequestApprovals.module.scss";
import useRequestApprovals from "../../../hooks/requestDetails/useRequestApprovals";
import { IRequestApprovalsProps } from "../../../entities/types";
import { getCurrencySymbol } from "../../../../../shared/utils/CommonUtils";
import EmptyState from "../../../../../shared/components/EmptyState/EmptyState";
import DetailsView from "../../../../../shared/components/DetailsView/DetailsView";

// Formats an approved amount; history entries can hold text such as "1,000".
const formatApprovedAmount = (
  amount: string | number,
  symbol: string,
): string => {
  const value = Number(String(amount).replace(/,/g, ""));

  return isNaN(value) ? "N/A" : `${symbol} ${value.toFixed(2)}`;
};

// RequestApprovals view.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function RequestApprovals(props: IRequestApprovalsProps) {
  const {
    hasManagerApproval,
    hasCeoApproval,
    managerApprovalDate,
    managerApprovedAmount,
    managerApprovedBy,
    managerComments,
    ceoApprovalDate,
    ceoApprovedAmount,
    ceoApprovedBy,
    ceoComments,
  } = useRequestApprovals(props);
  const symbol = getCurrencySymbol(props.selectedRow?.PaymentCurrency);

  return (
    <div className={styles.approvalSection}>
      {!hasManagerApproval && !hasCeoApproval && (
        <EmptyState message="No approvals yet" />
      )}
      {hasManagerApproval && (
        <div>
          <div className={styles.sectionTitle}>Manager Approval</div>

          <DetailsView
            items={[
              { label: "Date", value: managerApprovalDate },
              {
                label: "Approved amount",
                value: formatApprovedAmount(managerApprovedAmount, symbol),
              },
              { label: "Approved by", value: managerApprovedBy },
              { label: "Comments", value: managerComments },
            ]}
          />
        </div>
      )}
      {hasCeoApproval && (
        <div
          className={
            hasManagerApproval ? styles.ceoApprovalSection : undefined
          }
        >
          <div className={styles.sectionTitle}>CEO Approval</div>

          <DetailsView
            items={[
              { label: "Date", value: ceoApprovalDate },
              {
                label: "Approved amount",
                value: formatApprovedAmount(ceoApprovedAmount, symbol),
              },
              { label: "Approved by", value: ceoApprovedBy },
              { label: "Comments", value: ceoComments },
            ]}
          />
        </div>
      )}
    </div>
  );
}

export default RequestApprovals;
