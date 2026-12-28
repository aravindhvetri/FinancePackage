/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import { constants } from "../../../../../config/constants";
import styles from "./FinanceAction.module.scss";
import CustomTextarea from "../../../../../shared/components/CustomTextarea/CustomTextarea";
import CustomCalendar from "../../../../../shared/components/CustomCalendar/CustomCalendar";
import CustomInput from "../../../../../shared/components/CustomInput/CustomInput";
import CustomDropdown from "../../../../../shared/components/CustomDropdown/CustomDropdown";
import CustomButton from "../../../../../shared/components/CustomButton/CustomButton";
import { useToastNotifier } from "../../../../../context/ToastContext";
import { mapToDropdownOptions } from "../../../../../shared/utils/DropdownUtils";
import useFinanceAction from "../../../hooks/financeAction/useFinanceAction";
import { IFinanceActionProps } from "../../../entities/types";
import { getCurrencySymbol } from "../../../../../shared/utils/CommonUtils";

// FinanceAction view.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function FinanceAction(props: IFinanceActionProps) {
  const toast = useToastNotifier();
  const { selectedRow, onClose, onCancel, action } = props;
  const symbol = getCurrencySymbol(selectedRow?.PaymentCurrency);
  const {
    holdDescription,
    setHoldDescription,
    cancelDescription,
    setCancelDescription,
    scheduleDate,
    setScheduleDate,
    onHoldHistory,
    showRightSection,
    setShowRightSection,
    stopPaymentHistory,
    checked,
    setChecked,
    tds,
    setTds,
    otherDeduction,
    setOtherDeduction,
    finalPayment,
    invoice,
    setInvoice,
    igst,
    setIgst,
    cgst,
    setCgst,
    sgst,
    setSgst,
    paidAmount,
    setPaidAmount,
    reference,
    setReference,
    remarks,
    setRemarks,
    accounts,
    selectedAccount,
    setSelectedAccount,
    balanceAmount,
    isRightEnabled,
    currentPaymentItem,
    isEditMode,
    setIsEditMode,
    isNewRecord,
    handleOnHold,
    handleCancelPayment,
    handleSchedulePayment,
    handleUpdate,
    handleProceedPayment,
    formatCurrency,
    igstValue,
    cgstValue,
    sgstValue,
    restoreOriginalValues,
  } = useFinanceAction(props);

  return (
    <div>
      {action === constants.FinanceTeamAction.OnHold && (
        <section className={`${styles.actionPanel} ${styles.holdAction}`}>
          <div className={styles.actionHeader}>
            <span
              className={`${styles.actionIcon} pi pi-pause`}
              aria-hidden="true"
            />
            <div>
              <h3 className={styles.actionTitle}>On Hold</h3>
              <p className={styles.actionSubtitle}>
                Add a reason to place this payment on hold.
              </p>
            </div>
          </div>
          {onHoldHistory.length > 0 && (
            <div className={styles.actionHistory}>
              <h4 className={styles.historyTitle}>Previous Hold Reasons</h4>
              <div className={styles.historyList}>
                {onHoldHistory.map((item) => (
                  <div className={styles.historyItem} key={item.ID}>
                    <strong>{item.Date}</strong>
                    <span>{item.Reason}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className={styles.actionForm}>
            <CustomTextarea
              label="Are you sure want to hold the payment for this request?"
              id="description"
              placeholder="Enter"
              autoResize
              value={holdDescription}
              onChange={(e) => setHoldDescription(e.target.value)}
              rows={5}
              className={styles.actionInput}
            />
          </div>
          <div className={styles.actionFooter}>
            <CustomButton
              className={styles.cancelButton}
              label="No"
              onClick={onCancel}
            />
            <CustomButton
              className={styles.submitButton}
              label="Yes"
              onClick={handleOnHold}
            />
          </div>
        </section>
      )}

      {action === constants.FinanceTeamAction.CancelPayment && (
        <section className={`${styles.actionPanel} ${styles.cancelAction}`}>
          <div className={styles.actionHeader}>
            <span
              className={`${styles.actionIcon} pi pi-times`}
              aria-hidden="true"
            />
            <div>
              <h3 className={styles.actionTitle}>Cancel Payment</h3>
              <p className={styles.actionSubtitle}>
                Add a reason before cancelling this payment.
              </p>
            </div>
          </div>
          {stopPaymentHistory.length > 0 && (
            <div className={styles.actionHistory}>
              <h4 className={styles.historyTitle}>Previous Cancel Reasons</h4>
              <div className={styles.historyList}>
                {stopPaymentHistory.map((item) => (
                  <div className={styles.historyItem} key={item.ID}>
                    <strong>{item.Date}</strong>
                    <span>{item.Reason}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className={styles.actionForm}>
            <CustomTextarea
              label="Are you sure want to cancel the payment for this request?"
              id="description"
              placeholder="Enter"
              autoResize
              value={cancelDescription}
              onChange={(e) => setCancelDescription(e.target.value)}
              rows={5}
              className={styles.actionInput}
            />
          </div>
          <div className={styles.actionFooter}>
            <CustomButton
              className={styles.cancelButton}
              label="No"
              onClick={onCancel}
            />
            <CustomButton
              className={styles.submitButton}
              label="Yes"
              onClick={handleCancelPayment}
            />
          </div>
        </section>
      )}

      {action === constants.FinanceTeamAction.SchedulePayment && (
        <section className={`${styles.actionPanel} ${styles.scheduleAction}`}>
          <div className={styles.actionHeader}>
            <span
              className={`${styles.actionIcon} pi pi-calendar`}
              aria-hidden="true"
            />
            <div>
              <h3 className={styles.actionTitle}>Schedule Payment</h3>
              <p className={styles.actionSubtitle}>
                Choose when this payment should be processed.
              </p>
            </div>
          </div>
          <div className={styles.actionForm}>
            <CustomCalendar
              label="Deadline"
              id="deadline"
              placeholder="Deadline"
              dateFormat="dd/mm/y"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.value ?? null)}
              className={styles.actionInput}
              labelClassName={styles.categoryLabel}
            />
          </div>
          <div className={styles.actionFooter}>
            <CustomButton
              className={styles.cancelButton}
              label="No"
              onClick={onCancel}
            />
            <CustomButton
              className={styles.submitButton}
              label="Yes"
              onClick={handleSchedulePayment}
            />
          </div>
        </section>
      )}

      {action === constants.FinanceTeamAction.ProceedPayment && (
        <div className={styles.proceedPayment}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitle}>
              <span
                className={`${styles.paymentIcon} pi pi-wallet`}
                aria-hidden="true"
              />
              <span>Payment Info</span>
            </div>

            <div
              className={styles.sectionArrowContainer}
              onClick={() => {
                if (!isRightEnabled) {
                  toast("Please complete payment info details first");
                  return;
                }

                setShowRightSection(!showRightSection);
              }}
            >
              <div
                className={`${styles.sectionArrow} ${
                  !isRightEnabled ? styles.disabledArrow : ""
                }`}
                onClick={() => {
                  if (!isRightEnabled) return;
                  setShowRightSection(!showRightSection);
                }}
              >
                {showRightSection ? "❮" : "❯"}
              </div>
            </div>
          </div>

          <div className={styles.paymentInfoSection}>
            <div>
              <div className={styles.proceedPaymentLeftCon}>
                {currentPaymentItem && !isEditMode && (
                  <CustomButton
                    label="Edit"
                    icon="pi pi-pencil"
                    className={styles.editButton}
                    onClick={() => {
                      restoreOriginalValues();
                      setIsEditMode(true);
                    }}
                  />
                )}
                <CustomInput
                  label={`Total Amount (${symbol})`}
                  value={selectedRow?.FinalApprovedAmount || ""}
                  className="w-full"
                  disabled
                />
                <CustomInput
                  label={`TDS (if any) (${symbol})`}
                  // value={
                  //tds !== "" ? tds : formatCurrency(currentPaymentItem?.TDS)
                  //}
                  value={tds}
                  onChange={(e) => setTds(e.target.value)}
                  className="w-full"
                  disabled={!isEditMode}
                />{" "}
                <CustomInput
                  label={`Other Deduction (if any) (${symbol})`}
                  // value={
                  // otherDeduction !== ""
                  //   ? otherDeduction
                  //  : formatCurrency(currentPaymentItem?.OtherDeductions)
                  //}
                  value={otherDeduction}
                  onChange={(e) => setOtherDeduction(e.target.value)}
                  className="w-full"
                  disabled={!isEditMode}
                />
                <CustomInput
                  label={`Final Payment (${symbol})`}
                  value={formatCurrency(finalPayment)}
                  className="w-full"
                  disabled
                />{" "}
                <CustomInput
                  label="Invoice Number"
                  value={invoice}
                  onChange={(e) => setInvoice(e.target.value)}
                  className="w-full"
                  disabled={!isEditMode}
                />{" "}
                <div className={styles.gstField}>
                  <label className={styles.checkboxlbl}>GST Payment</label>

                  <input
                    className={styles.checkBox}
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => setChecked(e.target.checked ?? false)}
                    disabled={!isEditMode}
                  />
                </div>
                <CustomInput
                  label={`IGST Amount (${symbol})`}
                  value={isEditMode ? igst : igstValue}
                  onChange={(e) => setIgst(e.target.value)}
                  className="w-full"
                  disabled={!isEditMode}
                />{" "}
                {/*<CustomInput
                  value={cgst || cgstValue}
                  label={`CGST Amount (${symbol})`}

                  onChange={(e) => setCgst(e.target.value)}
                  className="w-full"
                  disabled={!isEditMode}
                />{" "}*/}
                <CustomInput
                  label={`CGST Amount (${symbol})`}
                  value={isEditMode ? cgst : cgstValue}
                  onChange={(e) => {
                    setCgst(e.target.value);
                    setSgst(e.target.value); // Automatically set SGST same as CGST
                  }}
                  className="w-full"
                  disabled={!isEditMode}
                />
                <CustomInput
                  label={`SGST Amount (${symbol})`}
                  value={isEditMode ? sgst : sgstValue}
                  onChange={(e) => setSgst(e.target.value)}
                  className="w-full"
                  disabled={!isEditMode}
                />{" "}
              </div>
              {(isNewRecord || isEditMode) && (
                <div className={styles.buttonsContainer}>
                  <CustomButton
                    className={styles.cancelButton}
                    label="Cancel"
                    onClick={() => {
                      if (isNewRecord) {
                        onClose();
                      } else {
                        restoreOriginalValues();
                        setIsEditMode(false);
                      }
                    }}
                  />
                  <CustomButton
                    className={styles.submitButton}
                    label={isNewRecord ? "Submit" : "Update"}
                    onClick={handleUpdate}
                    disabled={!isEditMode}
                  />
                </div>
              )}
            </div>

            <div
              className={`${styles.proceedPaymentRightCon} ${
                showRightSection ? styles.openPanel : ""
              }`}
            >
              <div className={styles.balanceHeader}>
                <i className="fa-solid fa-coins" aria-hidden="true" />
                <span>Balance Amount: {symbol} {balanceAmount.toFixed(2)}</span>
              </div>
              <div className={styles.paymentEntryGrid}>
                <div className={styles.paymentField}>
                  <CustomCalendar
                    label="Date"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.value ?? null)}
                    dateFormat="dd/mm/y"
                    className="w-full"
                    labelClassName={styles.categoryLabel}
                    placeholder="Select date"
                  />
                </div>
                <div
                  className={`${styles.paymentField} ${styles.paidAmountField}`}
                >
                  <label className={styles.categoryLabel}>Paid Amount</label>
                  <div className={styles.currencyInput}>
                    <span className={styles.currencyPrefix}>{symbol}</span>
                    <CustomInput
                      value={paidAmount}
                      onChange={(e) => setPaidAmount(e.target.value)}
                      className={styles.paidAmountInput}
                      inputAreaClassName={styles.paidAmountInputArea}
                    />
                  </div>
                </div>
                <div className={styles.paymentField}>
                  <CustomDropdown
                    label="Account"
                    //bind your account list here
                    value={selectedAccount}
                    onChange={(e) => setSelectedAccount(e.value)}
                    options={mapToDropdownOptions(accounts, {
                      label: (a) => a.code,
                      value: (a) => a,
                    })}
                    placeholder="Select"
                    className="w-full"
                    labelClassName={styles.categoryLabel}
                  />
                </div>
                <div className={styles.paymentField}>
                  <CustomInput
                    label="Reference"
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    className="w-full"
                    placeholder="Enter reference number"
                  />
                </div>
                <div className={styles.paymentRemarks}>
                  <CustomTextarea
                    label="Remarks"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    rows={4}
                    className="w-full"
                  />
                </div>
              </div>
              <div className={styles.buttonsContainer}>
                <CustomButton
                  className={styles.cancelButton}
                  label="No"
                  onClick={onCancel}
                />
                <CustomButton
                  className={styles.submitButton}
                  label="Yes"
                  onClick={handleProceedPayment}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FinanceAction;
