/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import { SHORT_MONTHS } from "../../../entities/constants";
import styles from "./RequestInfo.module.scss";
import fieldStyles from "../../../../../shared/components/CustomField/CustomField.module.scss";
import CustomCurrencyInput from "../../../../../shared/components/CustomCurrencyInput/CustomCurrencyInput";
import CustomButton from "../../../../../shared/components/CustomButton/CustomButton";
import { formatDate } from "../../../../../shared/utils/TimeFormat";
import CustomDropdown from "../../../../../shared/components/CustomDropdown/CustomDropdown";
import CustomInput from "../../../../../shared/components/CustomInput/CustomInput";
import CustomPeoplePicker from "../../../../../shared/components/CustomPeoplePicker/CustomPeoplePicker";
import CustomTextarea from "../../../../../shared/components/CustomTextarea/CustomTextarea";
import { mapToDropdownOptions } from "../../../../../shared/utils/DropdownUtils";
import { useToastNotifier } from "../../../../../context/ToastContext";
import { PrincipalType } from "@pnp/spfx-controls-react/lib/PeoplePicker";
import CustomDialog from "../../../../../shared/components/CustomDialog/CustomDialog";
import FinanceAction from "../../financeAction/FinanceAction/FinanceAction";
import AddVendor from "../../../../vendor/components/AddVendor/AddVendor";
import AddFreelancer from "../../../../freelancer/components/AddFreelancer/AddFreelancer";
import useRequestInfo from "../../../hooks/requestDetails/useRequestInfo";
import { IRequestInfoProps } from "../../../entities/types";

// RequestInfo view.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function RequestInfo(props: IRequestInfoProps) {
  const toast = useToastNotifier();
  const { context, selectedRow, mode, isEditing, onClose, refreshData } = props;
  const {
    setFormData,
    categories,
    selectedCategory,
    setSelectedCategory,
    selectedTypeOfService,
    setSelectedTypeOfService,
    vendors,
    selectedVendor,
    setSelectedVendor,
    selectedPaymentToVendor,
    setSelectedPaymentToVendor,
    selectedSubCategory,
    setSelectedSubCategory,
    freelancers,
    selectedFreelancers,
    setSelectedFreelancers,
    amount,
    setAmount,
    checked,
    setChecked,
    invoiceNumber,
    setInvoiceNumber,
    setSelectedUsers,
    tags,
    selecteTag,
    setSelectedTag,
    department,
    selectedDepartment,
    setSelectedDepartment,
    entity,
    selectedEntity,
    setSelectedEntity,
    ftAction,
    selectedFtAction,
    setSelectedFtAction,
    showFinancePopup,
    setShowFinancePopup,
    showPopup,
    setShowPopup,
    popupType,
    popupMode,
    selectedVendorForPopup,
    selectedFreelancerForPopup,
    handleAddClick,
    handleViewClick,
    selectedMonth,
    setSelectedMonth,
    years,
    selectedYear,
    setSelectedYear,
    description,
    setDescription,
    currencies,
    selectedCurrency,
    setSelectedCurrency,
    isCategoryWithPayment,
    isCategoryWithPaymentTwo,
    isPaymentTo,
    subCategoryLabel,
    isMarriageGift,
    isAddIcon,
    isPaymentToSelected,
    managerStatus,
    getSubCategoryOptions,
    ceoApprovalText,
    overallStatusText,
    updateRequest,
    isProcessLocked,
    isFieldDisabled,
  } = useRequestInfo(props);

  return (
    <div className={styles.pageBg}>
      <div className={styles.headerCard}>
        {/* ROW 1 */}
        <div className={styles.row}>
          <div className={styles.field}>
            <span className={styles.label}>Request ID</span>
            <span className={styles.value}>{selectedRow?.RequestID}</span>
          </div>

          <div className={styles.divider} />

          <div className={styles.field}>
            <span className={styles.label}>Requested By</span>
            <span className={styles.value}>
              {selectedRow?.PersonName.Title}
            </span>
          </div>

          <div className={styles.divider} />

          <div className={styles.field}>
            <span className={styles.statusBadge}>{overallStatusText}</span>
          </div>
        </div>

        {/* ROW 2 */}
        <div className={styles.row}>
          <div className={styles.field}>
            <span className={styles.label}>Date</span>
            <span className={styles.value}>
              {selectedRow?.Date ? formatDate(selectedRow.Date) : "-"}
            </span>
          </div>

          <div className={styles.divider} />

          <div className={styles.field}>
            <span className={styles.label}>Manager Approval</span>
            <span
              className={
                managerStatus === "Approved"
                  ? styles.valueApproved
                  : managerStatus === "Rejected"
                    ? styles.valueRejected
                    : managerStatus === "Pending"
                      ? styles.valuePending
                      : styles.valueMuted
              }
            >
              {managerStatus}
            </span>
          </div>

          <div className={styles.divider} />

          <div className={styles.field}>
            <span className={styles.label}>CEO Approval</span>
            <span
              className={
                ceoApprovalText === "Approved"
                  ? styles.valueApproved
                  : ceoApprovalText === "Rejected"
                    ? styles.valueRejected
                    : styles.valuePending
              }
            >
              {ceoApprovalText}
            </span>
          </div>
        </div>
      </div>
      <div className={styles.bodyCard}>
        <div className={styles.container}>
          <div className={styles.formGrid}>
            <CustomDropdown
              label="Category"
              id="category"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.value); // ✅ IMPORTANT

                setFormData((prev: any) => ({
                  ...prev,
                  Category: e.value?.name || "",
                }));
              }}
              options={mapToDropdownOptions(categories, {
                label: (i) => i.name,
                value: (i) => i,
              })}
              placeholder="Select"
              className="w-full"
              checkmark
              highlightOnSelect={false}
              disabled={isFieldDisabled}
            />

            {isCategoryWithPayment && (
              <CustomDropdown
                label={subCategoryLabel} //"Sub Category"
                id="subCategory"
                //value={selectedTypeOfService}
                value={
                  selectedCategory?.name === "Freelancer Payment" ||
                  selectedCategory?.name === "Vendor Payments"
                    ? selectedTypeOfService
                    : selectedCategory?.name ===
                          "Transfer of funds-miscellaneous" ||
                        selectedCategory?.name === "Labour Welfare Fund"
                      ? selectedVendor
                      : selectedSubCategory
                }
                //onChange={(e) => setSelectedTypeOfService(e.value)}
                onChange={(e) => {
                  if (
                    selectedCategory?.name === "Freelancer Payment" ||
                    selectedCategory?.name === "Vendor Payments"
                  ) {
                    setSelectedTypeOfService(e.value);
                  } else if (
                    selectedCategory?.name ===
                      "Transfer of funds-miscellaneous" ||
                    selectedCategory?.name === "Labour Welfare Fund"
                  ) {
                    setSelectedVendor(e.value);
                  } else {
                    setSelectedSubCategory(e.value);
                  }
                }}
                options={getSubCategoryOptions()}
                placeholder="Select"
                className="w-full"
                checkmark
                highlightOnSelect={false}
                disabled={isFieldDisabled}
              />
            )}
            {isCategoryWithPaymentTwo && (
              <div className={styles.halfColumn}>
                <label htmlFor="month" className={fieldStyles.label}>
                  SubCategory
                </label>
                <div className={styles.splitField}>
                  <CustomDropdown
                    id="month"
                    value={selectedMonth}
                    onChange={(e) => {
                      setSelectedMonth(e.value);
                    }}
                    options={mapToDropdownOptions(SHORT_MONTHS, {
                      label: (i) => i.Name,
                      value: (i) => i,
                    })}
                    placeholder="Month"
                    className="w-full"
                    checkmark
                    highlightOnSelect={false}
                    disabled={isFieldDisabled}
                  />

                  <CustomDropdown
                    id="year"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.value)}
                    options={mapToDropdownOptions(years, {
                      label: (i) => i.Year.toString(),
                      value: (i) => i,
                    })}
                    placeholder="Year"
                    className="w-full"
                    checkmark
                    highlightOnSelect={false}
                    disabled={isFieldDisabled}
                  />
                </div>
              </div>
            )}

            {isPaymentTo && (
              <div className={styles.paymentToField}>
                <label className={styles.paymentToHeader} htmlFor="paymentto">
                  <span className={styles.labelWithIcon}>
                    <span>Payment To</span>
                    {mode !== "PROCEED" && (
                      <span className={styles.iconGroup}>
                        {isAddIcon && (
                          <i
                            className="fa-solid fa-plus"
                            title="Add"
                            onClick={handleAddClick}
                          />
                        )}
                        {isPaymentToSelected && (
                          <i
                            className="fa-regular fa-eye"
                            title="View"
                            onClick={handleViewClick}
                          />
                        )}
                      </span>
                    )}
                  </span>
                </label>
                <CustomDropdown
                  id="paymentto"
                  value={
                    selectedCategory?.name === "Freelancer Payment"
                      ? selectedFreelancers
                      : selectedPaymentToVendor
                  }
                  onChange={(e) => {
                    if (selectedCategory?.name === "Freelancer Payment") {
                      setSelectedFreelancers(e.value);
                    } else {
                      setSelectedPaymentToVendor(e.value);
                    }
                  }}
                  options={
                    selectedCategory?.name === "Freelancer Payment"
                      ? mapToDropdownOptions(freelancers, {
                          label: (i) => i.FreelancerName, // adjust field name if needed
                          value: (i) => i,
                        })
                      : mapToDropdownOptions(vendors, {
                          label: (i) => i.VendorName,
                          value: (i) => i,
                        })
                  }
                  placeholder="Select"
                  className={styles.paymentToDropdown}
                  inputAreaClassName={styles.paymentToInputArea}
                  checkmark
                  highlightOnSelect={false}
                  disabled={isFieldDisabled}
                />
              </div>
            )}
            <CustomCurrencyInput
              label="Amount"
              id="amount"
              placeholder="Enter"
              value={amount}
              disabled={isMarriageGift || isFieldDisabled}
              currencies={currencies}
              currency={selectedCurrency}
              onCurrencyChange={setSelectedCurrency}
              currencyDisabled={isFieldDisabled}
              onChange={(e) => {
                setAmount(e.target.value);
                setFormData((prev: any) => ({
                  ...prev,
                  Amount: e.target.value,
                }));
              }}
            />

            <div className={styles.toggleField}>
              <label className={styles.toggleLabel}>Invoice Applicable</label>
              <input
                className={styles.checkBox}
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
                disabled={isFieldDisabled}
              />
            </div>

            <CustomInput
              label="Invoice Number"
              id="invoicenumber"
              className="w-full"
              placeholder="Enter"
              value={invoiceNumber}
              onChange={(e) => {
                setInvoiceNumber(e.target.value);
                setFormData((prev: any) => ({
                  ...prev,
                  invoiceNumber: e.target.value,
                }));
              }}
              disabled={isFieldDisabled}
            />

            <CustomDropdown
              label="Tag"
              id="tag"
              value={selecteTag}
              onChange={(e) => {
                setSelectedTag(e.value);
                setFormData((prev: any) => ({
                  ...prev,
                  Tags: e.value?.Title || "",
                }));
              }}
              options={mapToDropdownOptions(tags, {
                label: (i) => i.Title,
                value: (i) => i,
              })}
              placeholder="Select"
              className="w-full"
              checkmark
              highlightOnSelect={false}
              disabled={isFieldDisabled}
            />
            <CustomPeoplePicker
              key={selectedRow?.Id}
              label="Spent By"
              id="spendby"
              context={context}
              personSelectionLimit={1}
              showtooltip={true}
              ensureUser={true}
              principalTypes={[PrincipalType.User]} // ✅ this is valid
              webAbsoluteUrl={context.pageContext.web.absoluteUrl}
              //defaultSelectedUsers={[]}
              defaultSelectedUsers={
                selectedRow?.SpentBy?.EMail ? [selectedRow.SpentBy.EMail] : []
              }
              onChange={(items) => {
                const filtered = items.filter(
                  (u) =>
                    !u.loginName?.toUpperCase().includes("EXT") &&
                    u.secondaryText &&
                    u.secondaryText !== "",
                );
                setSelectedUsers(filtered);
                setFormData((prev: any) => ({
                  ...prev,
                  SpentById:
                    filtered.length > 0 ? filtered[0].secondaryText : "",
                }));
              }}
              disabled={isFieldDisabled}
            />
            <CustomDropdown
              label="Practice"
              id="department"
              value={selectedDepartment}
              onChange={(e) => {
                setSelectedDepartment(e.value);
                setFormData((prev: any) => ({
                  ...prev,
                  Department: e.value?.name || "",
                }));
              }}
              options={mapToDropdownOptions(department, {
                label: (i) => i.name,
                value: (i) => i,
              })}
              placeholder="Select"
              className="w-full"
              checkmark
              highlightOnSelect={false}
              disabled={isFieldDisabled}
            />
            <CustomDropdown
              label="Entity"
              id="entity"
              value={selectedEntity}
              onChange={(e) => {
                setSelectedEntity(e.value);
                setFormData((prev: any) => ({
                  ...prev,
                  Entity: e.value?.name || "",
                }));
              }}
              options={mapToDropdownOptions(entity, {
                label: (i) => i.name,
                value: (i) => i,
              })}
              placeholder="Select"
              className="w-full"
              checkmark
              highlightOnSelect={false}
              disabled={isFieldDisabled}
            />

            <CustomTextarea
              label="Description"
              id="description"
              placeholder="Enter"
              autoResize
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setFormData((prev: any) => ({
                  ...prev,
                  Description: e.target.value,
                }));
              }}
              rows={5}
              className="w-full"
              disabled={isFieldDisabled}
            />

            {mode === "PROCEED" && (
              <CustomDropdown
                label="Process"
                id="process"
                value={selectedFtAction}
                onChange={(e) => {
                  setSelectedFtAction(e.value);
                  setFormData((prev: any) => ({
                    ...prev,
                    FinanceTeamAction: e.value?.name || "",
                  }));
                }}
                options={mapToDropdownOptions(ftAction, {
                  label: (i) => i.name,
                  value: (i) => i,
                })}
                placeholder="Select"
                className="w-full"
                checkmark
                highlightOnSelect={false}
                disabled={isProcessLocked}
              />
            )}
          </div>
          <div className={styles.buttonsContainer}>
            <CustomButton
              className={styles.cancelButton}
              label="Cancel"
              onClick={onClose}
              //onClick={() => onOpenCeoRejectionPopup(selectedManPowerItem)}
              //onClick={handleReject}
            />
            {mode === "VIEW" && isEditing && (
              <CustomButton
                className={styles.submitButton}
                label="Update"
                onClick={updateRequest}
                //}}
              />
            )}
            {mode === "PROCEED" && !isProcessLocked && (
              <CustomButton
                className={styles.submitButton}
                label="Proceed"
                onClick={() => {
                  if (!selectedFtAction) {
                    toast.warn("Please select process");
                    return;
                  }

                  setShowFinancePopup(true);
                }}
              />
            )}
          </div>
        </div>
      </div>
      <CustomDialog
        visible={showFinancePopup}
        onHide={() => setShowFinancePopup(false)}
        size="sm"
        fixedHeight={false}
        animate
        compact
      >
        <FinanceAction
          context={context}
          selectedRow={selectedRow}
          action={selectedFtAction?.name || null}
          refreshData={refreshData}
          onCancel={() => setShowFinancePopup(false)}
          onClose={() => {
            setShowFinancePopup(false);
            onClose(); // 👈 close parent component also
          }}
        />
      </CustomDialog>
      <CustomDialog
        title={
          popupMode === "ADD"
            ? popupType === "VENDOR"
              ? "Add Vendor"
              : "Add Freelancer"
            : popupType === "VENDOR"
              ? "View Vendor"
              : "View Freelancer"
        }
        visible={showPopup}
        onHide={() => setShowPopup(false)}
        size="lg"
        animate
      >
        {popupType === "VENDOR" && (
          <AddVendor
            context={context}
            onClose={() => setShowPopup(false)}
            fetchVendorsDetails={() => {}}
            selectedVendor={
              popupMode === "VIEW" ? selectedVendorForPopup : null
            }
            mode={popupMode}
            setVendorMode={() => {}}
            onAddNewVendorClick={() => {}}
            vendorData={vendors}
          />
        )}

        {popupType === "FREELANCER" && (
          <AddFreelancer
            context={context}
            onClose={() => setShowPopup(false)}
            fetchFreelancersDetails={() => {}}
            selectedFreelancer={
              popupMode === "VIEW" ? selectedFreelancerForPopup : null
            }
            mode={popupMode}
            setFreelancerMode={() => {}}
            onAddNewFreelancerClick={() => {}}
            freelancerData={freelancers}
          />
        )}
      </CustomDialog>
    </div>
  );
}

export default RequestInfo;
