/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "./RequestPayments.module.scss";
import CustomTable from "../../../../../shared/components/CustomTable/CustomTable";
import useRequestPayments from "../../../hooks/requestDetails/useRequestPayments";
import { IRequestPaymentsProps } from "../../../entities/types";

// RequestPayments view.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function RequestPayments(props: IRequestPaymentsProps) {
  const { selectedRow } = props;
  const {
    payment,
    paymentGallery,
    formatCurrencyINR,
    formatDateDDMMYY,
    formatCGST,
  } = useRequestPayments(props);

  return (
    <div className={styles.paymentInfoSection}>
      <div className={styles.sectionTitle}>Payment Info</div>

      <div className={styles.paymentGrid}>
        <div>
          <label>Invoice Number</label>
          <input readOnly value={selectedRow?.InvoiceNumber || "-"} />
        </div>

        <div>
          <label>Final Amount</label>
          <input readOnly value={formatCurrencyINR(payment?.FinalAmount)} />
        </div>

        <div>
          <label>Approved Amount</label>
          <input readOnly value={formatCurrencyINR(payment?.AprvdAmount)} />
        </div>

        <div>
          <label>IGST Amount</label>
          <input readOnly value={formatCurrencyINR(payment?.IGSTAmount)} />
        </div>

        <div>
          <label>TDS</label>
          <input readOnly value={formatCurrencyINR(payment?.TDS)} />
        </div>

        <div>
          <label>CGST Amount</label>
          <input readOnly value={formatCGST(payment?.CGSTAmount, payment?.GSTIN)}/>
        </div>

        <div>
          <label>Other Deductions</label>
          <input readOnly value={formatCurrencyINR(payment?.OtherDeductions)}/>
        </div>

        <div>
          <label>SGST Amount</label>
          <input readOnly value={formatCGST(payment?.SGST, payment?.GSTIN)} />
        </div>
      </div>
      <div className={styles.paymentTable}>
        <CustomTable
          value={paymentGallery}
          dataKey={"Id"}
          loading={!paymentGallery}
          paginator={false}
          rows={paymentGallery?.length || 0}
          emptyMessage="No data available"
          columns={[
            { field: "Date", header: "Date", body: (rowData: any) => formatDateDDMMYY(rowData.Date), },
            { field: "Amount", header: "Amount", body: (rowData: any) => formatCurrencyINR(rowData.Amount) },
            { field: "Reference", header: "Reference" },
            { field: "Account", header: "Account" },
            {
              field: "Remarks",
              header: "Remarks",
              //body: (rowData) => rowBudget(rowData),
            },
          ]}
        />
      </div>
    </div>
  );
}

export default RequestPayments;
