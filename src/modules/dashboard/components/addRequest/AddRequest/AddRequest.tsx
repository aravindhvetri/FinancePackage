/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import { SHORT_MONTHS } from "../../../entities/constants";
import styles from "./AddRequest.module.scss";
import CustomButton from "../../../../../shared/components/CustomButton/CustomButton";
import CustomDialog from "../../../../../shared/components/CustomDialog/CustomDialog";
import CustomDropdown from "../../../../../shared/components/CustomDropdown/CustomDropdown";
import CustomInput from "../../../../../shared/components/CustomInput/CustomInput";
import CustomPeoplePicker from "../../../../../shared/components/CustomPeoplePicker/CustomPeoplePicker";
import CustomTextarea from "../../../../../shared/components/CustomTextarea/CustomTextarea";
import { mapToDropdownOptions } from "../../../../../shared/utils/DropdownUtils";
import { PrincipalType } from "@pnp/spfx-controls-react/lib/PeoplePicker";
import AddVendor from "../../../../vendor/components/AddVendor/AddVendor";
import AddFreelancer from "../../../../freelancer/components/AddFreelancer/AddFreelancer";
import fieldStyles from "../../../../../shared/components/CustomField/CustomField.module.scss";
import CustomCurrencyInput from "../../../../../shared/components/CustomCurrencyInput/CustomCurrencyInput";
import AddSubCategory from "../AddSubCategory/AddSubCategory";
import useAddRequest from "../../../hooks/addRequest/useAddRequest";
import { IAddRequestProps } from "../../../entities/types";

// AddRequest view.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function AddRequest(props: IAddRequestProps) {
  const { context, onClose } = props;
  const {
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
    selectedUsers,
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
    showPopup,
    setShowPopup,
    popupType,
    selectedVendorForPopup,
    selectedFreelancerForPopup,
    popupMode,
    files,
    setFiles,
    isSubmitting,
    showCategoryModal,
    setShowCategoryModal,
    newCategoryName,
    setNewCategoryName,
    newSubCategoryName,
    setNewSubCategoryName,
    validateField,
    selectedMonth,
    setSelectedMonth,
    years,
    selectedYear,
    setSelectedYear,
    description,
    setDescription,
    showConfirm,
    setShowConfirm,
    refreshVendors,
    refreshFreelancers,
    getSubCategoryOptions,
    isCategoryWithPayment,
    isSubCategoryMandatory,
    currencies,
    selectedCurrency,
    setSelectedCurrency,
    canAddSubCategory,
    showSubCategoryModal,
    setShowSubCategoryModal,
    filteredSubCategories,
    loadSubCategories,
    isCategoryWithPaymentTwo,
    isPaymentTo,
    subCategoryLabel,
    isMarriageGift,
    isAddIcon,
    isPaymentToSelected,
    validateBeforeConfirm,
    submitRequest,
    handleAddCategory,
    handleAddClick,
    handleViewClick,
  } = useAddRequest(props);

  return (
    <div className={styles.container}>
      <div className={styles.formGrid}>
        <CustomDropdown
          label={
            <span className={styles.labelWithIcon}>
              <span className={styles.categoryLabel}>Category</span>
              {/* <span className={styles.iconGroup}> */}
              <i
                className="fa-solid fa-plus"
                title="Add"
                onClick={() => setShowCategoryModal(true)}
              />
              {/* </span> */}
            </span>
          }
          id="category"
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.value);
            validateField("category", e.value);
          }}
          options={mapToDropdownOptions(categories, {
            label: (i) => i.name,
            value: (i) => i,
          })}
          labelClassName={styles.iconLabel}
          placeholder="Select"
          className={styles.iconDropdown}
          checkmark
          highlightOnSelect={false}
        />

        {isCategoryWithPayment && (
          <CustomDropdown
            label={
              <span className={styles.labelWithIcon}>
                <span
                  className={
                    isSubCategoryMandatory ? styles.categoryLabel : undefined
                  }
                >
                  {subCategoryLabel}
                </span>
                {canAddSubCategory && (
                  <i
                    className="fa-solid fa-plus"
                    title="Add sub category"
                    onClick={() => setShowSubCategoryModal(true)}
                  />
                )}
              </span>
            }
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
                selectedCategory?.name === "Transfer of funds-miscellaneous" ||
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
            labelClassName={styles.iconLabel}
          />
        )}
        {isCategoryWithPaymentTwo && (
          <div className={styles.halfColumn}>
            <label
              htmlFor="month"
              className={`${fieldStyles.label} ${styles.categoryLabel}`}
            >
              Sub-Category
            </label>
            <div className={styles.splitField}>
              <CustomDropdown
                id="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.value)}
                options={mapToDropdownOptions(SHORT_MONTHS, {
                  label: (i) => i.Name,
                  value: (i) => i,
                })}
                placeholder="Month"
                className="w-full"
                checkmark
                highlightOnSelect={false}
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
              />
            </div>
          </div>
        )}

        {isPaymentTo && (
          <div className={styles.paymentToField}>
            <label className={styles.paymentToHeader} htmlFor="paymentto">
              <span className={styles.labelWithIcon2}>
                <span className={styles.categoryLabel}>Payment To</span>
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
              </span>
            </label>
            <CustomDropdown
              key={selectedCategory?.name ?? ""}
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
              filter
              filterPlaceholder="Search"
            />
          </div>
        )}
        <CustomCurrencyInput
          label="Amount"
          id="amount"
          placeholder="Enter"
          value={amount}
          disabled={isMarriageGift}
          currencies={currencies}
          currency={selectedCurrency}
          onCurrencyChange={setSelectedCurrency}
          currencyDisabled={false}
          onKeyDown={(e) => {
            if (e.ctrlKey || e.metaKey) {
              return;
            }
            if (
              [
                "Backspace",
                "Delete",
                "ArrowLeft",
                "ArrowRight",
                "Tab",
              ].includes(e.key)
            )
              return;

            if (!/^[0-9.]$/.test(e.key)) {
              e.preventDefault();
            }

            if (e.key === "." && amount.includes(".")) {
              e.preventDefault();
            }
          }}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text");

            if (!/^\d*\.?\d*$/.test(pasted)) {
              e.preventDefault();
            }
          }}
          onChange={(e) => setAmount(e.target.value)}
          labelClassName={styles.categoryLabel}
        />

        <div className={styles.toggleField}>
          <label className={styles.toggleLabel}>Invoice Applicable</label>
          <input
            className={styles.checkBox}
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
          />
        </div>

        {checked && (
          <CustomInput
            label="Invoice Number"
            id="invoicenumber"
            className="w-full"
            placeholder="Enter"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
          />
        )}

        <CustomDropdown
          label="Tag"
          id="tag"
          value={selecteTag}
          onChange={(e) => setSelectedTag(e.value)}
          options={mapToDropdownOptions(tags, {
            label: (i) => i.Title,
            value: (i) => i,
          })}
          placeholder="Select"
          className="w-full"
          checkmark
          highlightOnSelect={false}
        />
        <CustomPeoplePicker
          label="Spent By"
          id="spendby"
          context={context}
          personSelectionLimit={1}
          showtooltip={true}
          ensureUser={true}
          principalTypes={[PrincipalType.User]} // ✅ this is valid
          webAbsoluteUrl={context.pageContext.web.absoluteUrl}
          defaultSelectedUsers={
            selectedUsers.length > 0 ? [selectedUsers[0].secondaryText] : []
          }
          onChange={(items) => {
            const filtered = items.filter(
              (u) =>
                !u.loginName?.toUpperCase().includes("EXT") &&
                u.secondaryText &&
                u.secondaryText !== "",
            );
            setSelectedUsers(filtered);
          }}
          labelClassName={styles.categoryLabel}
        />
        <CustomDropdown
          label="Practice"
          id="department"
          value={selectedDepartment}
          onChange={(e) => {
            setSelectedDepartment(e.value);
            validateField("department", e.value);
          }}
          options={mapToDropdownOptions(department, {
            label: (i) => i.name,
            value: (i) => i,
          })}
          placeholder="Select"
          className="w-full"
          checkmark
          highlightOnSelect={false}
          labelClassName={styles.categoryLabel}
        />
        <CustomDropdown
          label="Entity"
          id="entity"
          value={selectedEntity}
          onChange={(e) => {
            setSelectedEntity(e.value);
            validateField("entity", e.value);
          }}
          options={mapToDropdownOptions(entity, {
            label: (i) => i.name,
            value: (i) => i,
          })}
          placeholder="Select"
          className="w-full"
          checkmark
          highlightOnSelect={false}
          labelClassName={styles.categoryLabel}
        />
        <CustomTextarea
          label="Description"
          id="description"
          placeholder="Enter"
          autoResize
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full"
        />
      </div>
      <div className={styles.attachmentField}>
        <label className={styles.label}>Attachments</label>

        <div className={styles.fileInputWrapper}>
          <label className={styles.uploadDropzone}>
            <span className={styles.uploadIcon}>
              <i className="fa-solid fa-cloud-arrow-up" aria-hidden="true" />
            </span>
            <span className={styles.uploadPrompt}>
              <span className={styles.plusSign}>+</span>
              <span className={styles.uploadText}>Choose file</span>
            </span>
            <span className={styles.supportedText}>
              Choose one or more files to attach
            </span>
            <input
              type="file"
              multiple
              className={styles.hiddenInput}
              onChange={(e) => {
                const selectedFiles = Array.from(e.target.files || []);
                setFiles((currentFiles) => {
                  const additions = selectedFiles.filter(
                    (file, index) =>
                      !currentFiles.some(
                        (currentFile) =>
                          currentFile.name === file.name &&
                          currentFile.size === file.size &&
                          currentFile.lastModified === file.lastModified,
                      ) &&
                      !selectedFiles
                        .slice(0, index)
                        .some(
                          (previousFile) =>
                            previousFile.name === file.name &&
                            previousFile.size === file.size &&
                            previousFile.lastModified === file.lastModified,
                        ),
                  );
                  return [...currentFiles, ...additions];
                });
                e.target.value = "";
              }}
            />
          </label>

          <div className={styles.selectedSection}>
            <h4 className={styles.selectedFilesTitle}>
              Selected Files ({files.length})
            </h4>
            {files.length > 0 ? (
              <div className={styles.selectedFilesList}>
                {files.map((file, index) => (
                  <div
                    className={styles.selectedFileRow}
                    key={`${file.name}-${index}`}
                  >
                    <i
                      className={`fa-solid fa-file ${styles.selectedFileIcon}`}
                      aria-hidden="true"
                    />
                    <span className={styles.selectedFileName}>{file.name}</span>
                    <button
                      type="button"
                      className={styles.removeFileButton}
                      onClick={() =>
                        setFiles((currentFiles) =>
                          currentFiles.filter(
                            (_, fileIndex) => fileIndex !== index,
                          ),
                        )
                      }
                      aria-label={`Remove ${file.name}`}
                    >
                      <i className="fa-solid fa-xmark" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.noFiles}>No file chosen</div>
            )}
          </div>
        </div>
      </div>

      <div className={styles.buttonsContainer}>
        <CustomButton
          className={styles.cancelButton}
          label="Cancel"
          onClick={onClose}
          //onClick={() => onOpenCeoRejectionPopup(selectedManPowerItem)}
          //onClick={handleReject}
        />
        <CustomButton
          className={styles.submitButton}
          label="Submit"
          onClick={() => {
            if (!validateBeforeConfirm()) return;
            setShowConfirm(true);
          }}
        />
      </div>
      {showConfirm && (
        <div className={styles.confirmOverlay}>
          <div className={styles.confirmBox}>
            <p>Confirm</p>
            <p>Are you sure you want to proceed with submitting the request?</p>

            <div className={styles.confirmButtons}>
              <CustomButton label="No" onClick={() => setShowConfirm(false)} />
              <CustomButton
                label="Yes"
                onClick={submitRequest}
                disabled={isSubmitting}
                className={styles.submitButton}
              />
            </div>
          </div>
        </div>
      )}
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
        {/* VENDOR */}
        {popupType === "VENDOR" && (
          <AddVendor
            context={context}
            onClose={() => setShowPopup(false)}
            fetchVendorsDetails={refreshVendors}
            selectedVendor={
              popupMode === "VIEW" ? selectedVendorForPopup : null
            }
            mode={popupMode}
            setVendorMode={() => {}}
            onAddNewVendorClick={() => {}}
            vendorData={vendors}
          />
        )}

        {/* FREELANCER */}
        {popupType === "FREELANCER" && (
          <AddFreelancer
            context={context}
            onClose={() => setShowPopup(false)}
            fetchFreelancersDetails={refreshFreelancers}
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
      {showSubCategoryModal && selectedCategory && (
        <AddSubCategory
          categoryName={selectedCategory.name}
          existingSubCategories={filteredSubCategories}
          onClose={() => setShowSubCategoryModal(false)}
          onSaved={loadSubCategories}
        />
      )}
      {showCategoryModal && (
        <div className={styles.confirmOverlay}>
          <div className={styles.confirmBox}>
            <p className={styles.ctgryHeaderLbl}>Add Category</p>
            <div className={styles.ctgryCon}>
              <CustomInput
                label="Category Name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Enter category name"
                labelClassName={styles.categoryLabel}
              />
            </div>
            <div className={styles.ctgryCon}>
              <CustomInput
                label="Sub Category"
                value={newSubCategoryName}
                onChange={(e) => setNewSubCategoryName(e.target.value)}
                placeholder="Enter sub category"
              />
            </div>

            <div className={styles.confirmButtons}>
              <CustomButton
                label="Cancel"
                onClick={() => {
                  setShowCategoryModal(false);
                  setNewCategoryName("");
                  setNewSubCategoryName("");
                }}
                className={styles.cancelButton}
              />
              <CustomButton
                label="Submit"
                onClick={handleAddCategory}
                className={styles.submitButton}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AddRequest;
