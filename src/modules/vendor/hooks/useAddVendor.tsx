/* eslint-disable @typescript-eslint/no-floating-promises */
import { buildVendorId } from "../utils/vendorUtils";
import { IAddVendorProps } from "../entities/types";
import { useState, useEffect } from "react";
import { IVendorData, ITypeOfServiceOption } from "../../../types/Types";
import { useToastNotifier } from "../../../context/ToastContext";
import {
  fetchTypeOfService,
  addNewVendor,
  fetchVendors,
  updateVendor,
  uploadVendorAttachment,
  getVendorAttachments,
} from "../services/VendorServices";
import useHasPaymentHistory from "../../../shared/hooks/useHasPaymentHistory";

// Data and state layer for AddVendor.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useAddVendor = ({ onClose, fetchVendorsDetails, selectedVendor, mode, vendorData, openedFromRequest, setVendorMode }: IAddVendorProps) => {
  const toast = useToastNotifier();
  // Delete is offered only once we know there are no payments.
  const hasPaymentHistory = useHasPaymentHistory(
    "vendor",
    openedFromRequest ? undefined : selectedVendor?.ID,
  );
  const canDelete = hasPaymentHistory === false;
  const [vendorName, setVendorName] = useState("");
  const [mobileNo, setMobileNo] = useState("");
  const [emailId, setEmailId] = useState("");
  const [checked, setChecked] = useState(false);

  const [typeOfServices, setTypeOfServices] = useState<ITypeOfServiceOption[]>(
    [],
  );

  const [selectedTypeOfServices, setSelectedTypeOfServices] =
    useState<ITypeOfServiceOption | null>(null);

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

  // Fills the form from the saved vendor.
  const fillForm = (): void => {
    if (selectedVendor) {
      setVendorName(selectedVendor.VendorName || "");
      // Saved as a number or empty; the inputs and checks need text.
      setMobileNo(String(selectedVendor.MobileNumber ?? ""));
      setEmailId(selectedVendor.EmailID || "");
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
  };

  useEffect(() => {
    fillForm();
  }, [selectedVendor, typeOfServices]);

  // Edit drops the changes and returns to view mode; Add closes the popup.
  const handleCancel = (): void => {
    if (mode !== "EDIT") {
      onClose();
      return;
    }
    fillForm();
    setAttachment(null);
    setVendorMode("VIEW");
  };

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

  const generateVendorId = () => buildVendorId(vendorList);

  const validateBeforeSubmit = (): boolean => {
    //vendor name
    if (!vendorName.trim()) {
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
      mobileNo &&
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
      emailId.trim() &&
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
        // The services return a failed save instead of throwing it.
        const { error } = await updateVendor(selectedVendor.ID, payload);
        if (error) {
          toast.error("Failed to update vendor");
          return;
        }
        itemId = selectedVendor.ID;
        toast.success("Vendor updated successfully");
      } else {
        const res = await addNewVendor({
          ...payload,
          VendorID: generateVendorId(),
        });
        if (res.error) {
          toast.error("Failed to add vendor");
          return;
        }

        itemId = res?.data?.data?.ID;
        toast.success("Vendor added successfully");
      }

      if (attachment && itemId) {
        const { error } = await uploadVendorAttachment(itemId, attachment);
        if (error) {
          toast.error("Vendor saved, but the attachment failed to upload");
        }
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
      const { error } = await updateVendor(selectedVendor.ID, {
        IsDeleted: true,
      });
      if (error) {
        toast.error("Failed to delete vendor");
        return;
      }

      toast.success("Vendor deleted successfully");

      setShowProceedPopup(false);
      fetchVendorsDetails(); // refresh table
      onClose(); // close modal
    } catch (error) {
      toast.error("Failed to delete vendor");
    }
  };

  return {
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
  };
};

export default useAddVendor;
