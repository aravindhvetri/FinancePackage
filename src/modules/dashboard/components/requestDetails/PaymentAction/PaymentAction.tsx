/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "./PaymentAction.module.scss";
import CustomTable from "../../../../../shared/components/CustomTable/CustomTable";
import usePaymentAction from "../../../hooks/requestDetails/usePaymentAction";
import { IPaymentActionProps } from "../../../entities/types";
import { formatCurrency } from "../../../../../shared/utils/CommonUtils";

// PaymentAction view.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function PaymentAction(props: IPaymentActionProps) {
  const {
    holdHistoryTableData,
    cancelHistoryTableData,
    showHoldTable,
    showCancelTable,
  } = usePaymentAction(props);

  return (
    <div className={styles.approvalSection}>
      {showHoldTable && holdHistoryTableData.length > 0 && (
        <div className={styles.paymentTable}>
          <CustomTable
            value={holdHistoryTableData}
            dataKey={"Id"}
            loading={!holdHistoryTableData}
            paginator={false}
            rows={holdHistoryTableData?.length || 0}
            emptyMessage="No hold history available"
            columns={[
              {
                field: "Date",
                header: "Date",
                body: (rowData: any) => rowData.Date,
              },
              {
                field: "Amount",
                header: "Amount",
                body: (rowData: any) =>
                  rowData.Amount
                    ? formatCurrency(
                        rowData.Amount,
                        props.selectedRow?.PaymentCurrency,
                      )
                    : rowData.Amount,
              },
              {
                field: "Reference",
                header: "Reference",
              },
              {
                field: "Account",
                header: "Account",
              },
              {
                field: "Remarks",
                header: "Remarks",
              },
            ]}
          />
        </div>
      )}
      {showCancelTable && cancelHistoryTableData.length > 0 && (
        <div className={styles.paymentTable}>
          <CustomTable
            value={cancelHistoryTableData}
            dataKey={"Id"}
            loading={!cancelHistoryTableData}
            paginator={false}
            rows={cancelHistoryTableData?.length || 0}
            emptyMessage="No cancel history available"
            columns={[
              {
                field: "Date",
                header: "Date",
                body: (rowData: any) => rowData.Date,
              },
              {
                field: "Amount",
                header: "Amount",
                body: (rowData: any) =>
                  rowData.Amount
                    ? formatCurrency(
                        rowData.Amount,
                        props.selectedRow?.PaymentCurrency,
                      )
                    : rowData.Amount,
              },
              {
                field: "Reference",
                header: "Reference",
              },
              {
                field: "Account",
                header: "Account",
              },
              {
                field: "Remarks",
                header: "Remarks",
              },
            ]}
          />
        </div>
      )}
    </div>
  );
}

export default PaymentAction;
