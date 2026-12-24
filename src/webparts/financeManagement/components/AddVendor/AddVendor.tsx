/* eslint-disable @typescript-eslint/no-floating-promises */
import * as React from "react";
import styles from "./AddVendorStyle.module.scss";
import { useState, useEffect } from "react";
import { Button } from "primereact/button";
import InputField from "../InputField/InputField";
import { mapToDropdownOptions } from "../../../../utils/dropdown";
import { VendorData, TypeOfServiceOption } from "../../../../types";
import { toast } from "react-toastify";
import {
  fetchTypeOfService,
  addNewVendor,
  fetchVendors,
  updateVendor,
  uploadVendorAttachment,
  getVendorAttachments,
} from "../../../../CommonServices/VendorService";

interface AddVendorProps {
  context: any;
  fetchVendorsDetails: any;
  onAddNewVendorClick: () => void;
  onClose: () => void;
  mode: "ADD" | "VIEW" | "EDIT";
  selectedVendor: VendorData | null;
  setVendorMode: (mode: "ADD" | "VIEW" | "EDIT") => void;
  vendorData: VendorData[];
}

function AddVendor({
  context,
  onClose,
  fetchVendorsDetails,
  selectedVendor,
  mode,
  setVendorMode,
  vendorData,
}: AddVendorProps) {
  const [vendorName, setVendorName] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [emailId, setEmailId] = useState("");
  const [checked, setChecked] = useState(false);
  const [typeOfServices, setTypeOfServices] = useState<TypeOfServiceOption[]>(
    [],
  );
  const [selectedTypeOfServices, setSelectedTypeOfServices] =
    useState<TypeOfServiceOption | null>(null);
  const [accountName, setAccountName] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccNo, setBankAccNamo] = useState("");
  const [bankIfscCode, setBankIfscCode] = useState("");
  const [additionalDetails, setAdditionalDetails] = useState("");
  const [gstNumber, setGstNumber] = useState("");
  const [vendorList, setVendorList] = useState<any[]>([]);
  const [showProceedPopup, setShowProceedPopup] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [existingAttachment, setExistingAttachment] = useState<any>(null);

  useEffect(() => {
    if (selectedVendor) {
      setVendorName(selectedVendor.VendorName);
      setMobileNo(selectedVendor.MobileNumber);
      setEmailId(selectedVendor.EmailID);
      setChecked(!!selectedVendor.GSTVentor);
      setGstNumber(selectedVendor.GSTNumber || "");
      setAccountName(selectedVendor.AccountName || "");
      setBankName(selectedVendor.BankName || "");
      setBankAccNamo(selectedVendor.AccountNumber || "");
      setBankIfscCode(selectedVendor.IFSCCode || "");
      setAdditionalDetails(selectedVendor.AdditionalDetails || "");
      // setSelectedTypeOfServices(
      //   selectedVendor.TypeOfservice
      //     ? { name: selectedVendor.TypeOfservice }
      //     : null,
      // );
      const selectedType = typeOfServices.find(
        (item) => item.name === selectedVendor.TypeOfservice,
      );

      setSelectedTypeOfServices(selectedType || null);
    }
  }, [selectedVendor, typeOfServices]);

  useEffect(() => {
    const loadTypeOfService = async () => {
      const { data, error } = await fetchTypeOfService();
      if (data) {
        setTypeOfServices(data);
      } else {
        toast.error("Failed to load roles");
      }
    };
    loadTypeOfService();
  }, []);

  useEffect(() => {
    const loadVendors = async () => {
      const { data } = await fetchVendors(); // VendorDetails list
      if (data) setVendorList(data);
    };
    loadVendors();
  }, []);

  const generateVendorId = () => {
    if (!vendorList.length) return "VEN001";

    const lastVendor = vendorList
      .filter((v) => v.VendorID)
      .sort((a, b) => b.ID - a.ID)[0];

    if (!lastVendor?.VendorID) return "VEN001";

    const lastNumber = parseInt(lastVendor.VendorID.substring(3), 10);
    return `VEN${String(lastNumber + 1).padStart(3, "0")}`;
  };

  const validateBeforeSubmit = (): boolean => {
    //vendor name
    if (!vendorName) {
      toast.warn("Please enter Vendor Name");
      return false;
    }
    if (
      vendorData.some(
        (item) =>
          item.VendorName?.trim().toLowerCase() ===
            vendorName.trim().toLowerCase() && item.ID !== selectedVendor?.ID,
      )
    ) {
      toast.warn("Vendor Name already exists");
      return false;
    }
    // Mobile Number
    if (mobileNo && !/^\d{10}$/.test(mobileNo)) {
      toast.warn("Please enter a valid Mobile Number");
      return false;
    }
    if (
      vendorData.some(
        (item) =>
          item.MobileNumber?.toString() === mobileNo &&
          item.ID !== selectedVendor?.ID,
      )
    ) {
      toast.warn("Mobile No already exists");
      return false;
    }
    // Email ID
    if (emailId?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailId.trim())) {
      toast.warn("Please enter a valid Email ID");
      return false;
    }

    if (
      vendorData.some(
        (item) =>
          item.EmailID?.trim().toLowerCase() === emailId.trim().toLowerCase() &&
          item.ID !== selectedVendor?.ID,
      )
    ) {
      toast.warn("Email ID already exists");
      return false;
    }

    // GST Number - mandatory only when GST vendor is checked
    if (checked) {
      if (!gstNumber?.trim()) {
        toast.warn("Please enter GST Number");
        return false;
      }
      if (
        vendorData.some(
          (item) =>
            item.GSTNumber?.trim().toUpperCase() ===
              gstNumber.trim().toUpperCase() && item.ID !== selectedVendor?.ID,
        )
      ) {
        toast.warn("GST Number already exists");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (mode === "VIEW") return;

    const payload = {
      VendorName: vendorName,
      AccountNumber: bankAccNo,
      IFSCCode: bankIfscCode,
      //MobileNumber: Number(mobileNo),
      MobileNumber: mobileNo ? Number(mobileNo) : null,
      EmailID: emailId,
      AdditionalDetails: additionalDetails,
      GSTVentor: checked,
      GSTNumber: checked ? gstNumber : null,
      AccountName: accountName,
      BankName: bankName,
      TypeOfservice: selectedTypeOfServices?.name,
    };

    try {
      let itemId: number | null = null;

      if (mode === "EDIT" && selectedVendor) {
        await updateVendor(selectedVendor.ID, payload)
          .then(() => {
            toast.success("Vendor updated successfully");
          })
          .catch((err) => {
            toast.error("Failed to update vendor");
          });
        itemId = selectedVendor.ID;
      } else {
        const res = await addNewVendor({
          ...payload,
          VendorID: generateVendorId(),
        });
        console.log("Add Vendor Response:", res);

        itemId = res?.data?.data?.ID;
        toast.success("Vendor added successfully");
      }

      if (attachment && itemId) {
        await uploadVendorAttachment(itemId, attachment);
      }

      await fetchVendorsDetails();
      onClose();
    } catch (err) {
      toast.error("Failed to save vendor");
    }
  };

  useEffect(() => {
    const loadAttachments = async () => {
      if (!selectedVendor?.ID) return;

      try {
        const res = await getVendorAttachments(selectedVendor.ID);

        if (res.data && res.data.length > 0) {
          setExistingAttachment(res.data[0]); // single attachment
        } else {
          setExistingAttachment(null);
        }
      } catch (error) {
        console.error("Error fetching attachments", error);
      }
    };
    loadAttachments();
  }, [selectedVendor]);

  const isViewMode = mode === "VIEW";

  const handleDeleteVendor = async () => {
    if (!selectedVendor) return;

    try {
      await updateVendor(selectedVendor.ID, {
        IsDeleted: true,
      });

      toast.success("Vendor deleted successfully");

      setShowProceedPopup(false);
      fetchVendorsDetails(); // refresh table
      onClose(); // close modal
    } catch (error) {
      toast.error("Failed to delete vendor");
    }
  };

  return (
    <>
      <div className={styles.formHeader}>
        {mode === "VIEW" && (
          <>
            <button className={styles.reqEditBtn}>
              <i
                className="fa-solid fa-pen-to-square"
                onClick={() => setVendorMode("EDIT")}
                title="Edit Vendor"
              />
            </button>
            <button className={styles.reqEditBtn}>
              <i
                className="fa-solid fa-trash"
                onClick={() => setShowProceedPopup(true)}
                title="Edit Vendor"
              />
            </button>
          </>
        )}
      </div>
      <div className={styles.container}>
        <div className={styles.formGrid}>
          <InputField
            type="input-text"
            label="Vendor Name"
            id="vendorName"
            className="w-full"
            placeholder="Enter"
            value={vendorName}
            onChange={(e) => setVendorName(e.target.value)}
            disabled={isViewMode}
            labelClassName={styles.categoryLabel}
          />
          <InputField
            type="input-text"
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
            <InputField
              type="input-text"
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

          <InputField
            type="input-text"
            label="Email Id"
            id="emailId"
            className="w-full"
            placeholder="Enter"
            value={emailId}
            onChange={(e) => setEmailId(e.target.value)}
            disabled={isViewMode}
          />

          <InputField
            type="dropdown"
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

          <InputField
            type="input-text"
            label="Account Name"
            id="accName"
            className="w-full"
            placeholder="Enter"
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            disabled={isViewMode}
          />

          <InputField
            type="input-text"
            label="Bank Name"
            id="bankName"
            className="w-full"
            placeholder="Enter"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            disabled={isViewMode}
          />

          <InputField
            type="input-text"
            label="Bank Account Number"
            id="bankAccNo"
            className="w-full"
            placeholder="Enter"
            value={bankAccNo}
            onChange={(e) => setBankAccNamo(e.target.value)}
            disabled={isViewMode}
          />

          <InputField
            type="input-text"
            label="Bank IFSC Code"
            id="bankIfscCode"
            className="w-full"
            placeholder="Enter"
            value={bankIfscCode}
            onChange={(e) => setBankIfscCode(e.target.value)}
            disabled={isViewMode}
          />

          <InputField
            type="input-textarea"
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

        <div className={styles.buttonsContainer}>
          <Button
            className={styles.cancelButton}
            label="Cancel"
            onClick={onClose}
          />
          {mode !== "VIEW" && (
            <Button
              className={styles.submitButton}
              label={mode === "EDIT" ? "Update" : "Submit"}
              onClick={async () => {
                if (!validateBeforeSubmit()) return;
                await handleSubmit();
              }}
            />
          )}
        </div>
        {showProceedPopup && (
          <div className={styles.confirmOverlay}>
            <div className={styles.confirmBox}>
              <p className={styles.confirmTitle}>Confirm</p>
              <p className={styles.confirmMessage}>
                Are you sure you want to delete this vendor?
              </p>

              <div className={styles.confirmButtons}>
                <Button
                  label="No"
                  className={styles.noBtn}
                  onClick={() => setShowProceedPopup(false)}
                />
                <Button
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
