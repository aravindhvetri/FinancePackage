/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "./AddVendor.module.scss";
import DetailsView from "../../../../shared/components/DetailsView/DetailsView";
import CustomButton from "../../../../shared/components/CustomButton/CustomButton";
import CustomInput from "../../../../shared/components/CustomInput/CustomInput";
import CustomDropdown from "../../../../shared/components/CustomDropdown/CustomDropdown";
import CustomTextarea from "../../../../shared/components/CustomTextarea/CustomTextarea";
import { mapToDropdownOptions } from "../../../../shared/utils/DropdownUtils";
import useAddVendor from "../../hooks/useAddVendor";
import { IAddVendorProps } from "../../entities/types";

// AddVendor view.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function AddVendor(props: IAddVendorProps) {
  const {
    onClose,
    mode,
    setVendorMode,
    openedFromRequest,
    canEdit = true,
  } = props;
  const {
    vendorName,
    setVendorName,
    mobileNo,
    setMobileNo,
    emailId,
    setEmailId,
    checked,
    setChecked,
    typeOfServices,
    selectedTypeOfServices,
    setSelectedTypeOfServices,
    accountName,
    setAccountName,
    bankName,
    setBankName,
    bankAccNo,
    setBankAccNamo,
    bankIfscCode,
    setBankIfscCode,
    additionalDetails,
    setAdditionalDetails,
    gstNumber,
    setGstNumber,
    showProceedPopup,
    setShowProceedPopup,
    attachment,
    setAttachment,
    existingAttachment,
    validateBeforeSubmit,
    handleSubmit,
    isViewMode,
    handleDeleteVendor,
    canDelete,
    handleCancel,
  } = useAddVendor(props);

  return (
    <>
      <div className={styles.formHeader}>
        {mode === "VIEW" && (
          <>
            {canEdit && (
              <button className={styles.reqEditBtn}>
                <i
                  className="fa-solid fa-pen-to-square"
                  onClick={() => setVendorMode("EDIT")}
                  title="Edit Vendor"
                />
              </button>
            )}
            {!openedFromRequest && canDelete && (
              <button className={styles.reqEditBtn}>
                <i
                  className="fa-solid fa-trash"
                  onClick={() => setShowProceedPopup(true)}
                  title="Delete Vendor"
                />
              </button>
            )}
          </>
        )}
      </div>
      <div className={styles.container}>
        {mode === "VIEW" ? (
          <DetailsView
            items={[
              { label: "Vendor Name", value: vendorName },
              { label: "Mobile Number", value: mobileNo },
              { label: "GST Vendor", value: checked ? "Yes" : "No" },
              ...(checked ? [{ label: "GST Number", value: gstNumber }] : []),
              { label: "Email Id", value: emailId },
              { label: "Type", value: selectedTypeOfServices?.name },
              { label: "Account Name", value: accountName },
              { label: "Bank Name", value: bankName },
              { label: "Bank Account Number", value: bankAccNo },
              { label: "Bank IFSC Code", value: bankIfscCode },
              { label: "Additional Details", value: additionalDetails },
              {
                label: "Attachment",
                value: existingAttachment && (
                  <a
                    href={existingAttachment.ServerRelativeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.downloadLink}
                  >
                    {existingAttachment.FileName}
                  </a>
                ),
              },
            ]}
          />
        ) : (
        <div className={styles.formGrid}>
          <CustomInput
            label="Vendor Name"
            id="vendorName"
            className="w-full"
            placeholder="Enter"
            value={vendorName}
            onChange={(e) => setVendorName(e.target.value)}
            disabled={isViewMode}
            labelClassName={styles.categoryLabel}
          />
          <CustomInput
            label="Mobile Number"
            id="mobNo"
            className="w-full"
            placeholder="Enter"
            value={mobileNo}
            disabled={isViewMode}
            onKeyDown={(e) => {
              // Allow navigation keys
              if (
                [
                  "Backspace",
                  "Delete",
                  "ArrowLeft",
                  "ArrowRight",
                  "Tab",
                ].includes(e.key)
              ) {
                return;
              }

              // Allow only digits
              if (!/^[0-9]$/.test(e.key)) {
                e.preventDefault();
              }

              // Limit to 10 digits
              if (mobileNo.length >= 10) {
                e.preventDefault();
              }
            }}
            onPaste={(e) => {
              const pasted = e.clipboardData.getData("text");

              // Allow only digits & max 10 length
              if (!/^\d{1,10}$/.test(pasted)) {
                e.preventDefault();
              }
            }}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "").slice(0, 10);
              setMobileNo(value);
            }}
          />

          <div className={styles.toggleField}>
            <label className={styles.toggleLabel}>GST Vendor</label>
            <input
              className={styles.checkBox}
              type="checkbox"
              checked={checked}
              onChange={(e) => {
                setChecked(e.target.checked);

                // auto clear GST number when unchecked (important)
                if (!e.target.checked) setGstNumber("");
              }}
              disabled={isViewMode}
            />
          </div>

          {checked && (
            <CustomInput
              label="GST Number"
              id="gstNo"
              className="w-full"
              placeholder="Enter"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value)}
              disabled={isViewMode}
              labelClassName={styles.categoryLabel}
            />
          )}

          <CustomInput
            label="Email Id"
            id="emailId"
            className="w-full"
            placeholder="Enter"
            value={emailId}
            onChange={(e) => setEmailId(e.target.value)}
            disabled={isViewMode}
          />

          <CustomDropdown
            label="Type"
            id="type"
            value={selectedTypeOfServices}
            onChange={(e) => setSelectedTypeOfServices(e.value)}
            options={mapToDropdownOptions(typeOfServices, {
              label: (i?: any) => i.name,
              value: (i) => i,
            })}
            placeholder="Select"
            className="w-full"
            checkmark
            highlightOnSelect={false}
            disabled={isViewMode}
          />

          <CustomInput
            label="Account Name"
            id="accName"
            className="w-full"
            placeholder="Enter"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            disabled={isViewMode}
          />

          <CustomInput
            label="Bank Name"
            id="bankName"
            className="w-full"
            placeholder="Enter"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            disabled={isViewMode}
          />

          <CustomInput
            label="Bank Account Number"
            id="bankAccNo"
            className="w-full"
            placeholder="Enter"
            value={bankAccNo}
            onChange={(e) => setBankAccNamo(e.target.value)}
            disabled={isViewMode}
          />

          <CustomInput
            label="Bank IFSC Code"
            id="bankIfscCode"
            className="w-full"
            placeholder="Enter"
            value={bankIfscCode}
            onChange={(e) => setBankIfscCode(e.target.value)}
            disabled={isViewMode}
          />

          <CustomTextarea
            label="Additional Details"
            id="details"
            placeholder="Enter"
            autoResize
            value={additionalDetails}
            onChange={(e) => setAdditionalDetails(e.target.value)}
            rows={5}
            className="w-full"
            disabled={isViewMode}
          />

          <div className={styles.fileField}>
            <label className={styles.fileLabel}>Attachment</label>

            {/* Show existing attachment (EDIT / VIEW) */}
            {!attachment && existingAttachment && (
              <div className={styles.attachmentPreview}>
                <span className={styles.fileName}>
                  {existingAttachment.FileName}
                </span>

                <a
                  href={existingAttachment.ServerRelativeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.downloadLink}
                >
                  View / Download
                </a>
              </div>
            )}

            {/* Always show file input (except VIEW mode) */}
            {!isViewMode && (
              <div className={styles.fileUploadWrapper}>
                <label className={styles.customFileButton}>
                  Choose File
                  <input
                    type="file"
                    className={styles.hiddenFileInput}
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        setAttachment(e.target.files[0]);
                      }
                    }}
                  />
                </label>

                <span className={styles.fileStatus}>
                  {attachment ? attachment.name : "No file chosen"}
                </span>
              </div>
            )}

            {/* ✅ Show selected new file */}
            {/*} {attachment && (
              <div className={styles.fileName}>Selected: {attachment.name}</div>
            )}*/}
          </div>
        </div>
        )}

        {mode !== "VIEW" && (
          <div className={styles.buttonsContainer}>
            <CustomButton
              className={styles.cancelButton}
              label="Cancel"
              onClick={handleCancel}
            />
            <CustomButton
              className={styles.submitButton}
              label={mode === "EDIT" ? "Update" : "Submit"}
              onClick={async () => {
                if (!validateBeforeSubmit()) return;
                await handleSubmit();
              }}
            />
          </div>
        )}
        {showProceedPopup && (
          <div className={styles.confirmOverlay}>
            <div className={styles.confirmBox}>
              <p className={styles.confirmTitle}>Confirm</p>
              <p className={styles.confirmMessage}>
                Are you sure you want to delete this vendor?
              </p>

              <div className={styles.confirmButtons}>
                <CustomButton
                  label="No"
                  className={styles.noBtn}
                  onClick={() => setShowProceedPopup(false)}
                />
                <CustomButton
                  label="Yes"
                  className={styles.yesBtn}
                  onClick={handleDeleteVendor}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default AddVendor;
