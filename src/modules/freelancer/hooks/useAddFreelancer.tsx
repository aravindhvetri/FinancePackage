/* eslint-disable @typescript-eslint/no-floating-promises */
import { buildFreelancerId } from "../utils/freelancerUtils";
import { IAddFreelancerProps } from "../entities/types";
import { useState, useEffect } from "react";
import { IFreelancerData, ITypeOfServiceOption } from "../../../types/Types";
import { useToastNotifier } from "../../../context/ToastContext";
import {
  fetchTypeOfService,
  addNewFreelancer,
  fetchFreelancers,
  updateFreelancer,
  getFreelancerAttachments,
  uploadFreelancerAttachment,
} from "../services/FreelancerServices";
import useHasPaymentHistory from "../../../shared/hooks/useHasPaymentHistory";

// Data and state layer for AddFreelancer.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useAddFreelancer = ({ onClose, fetchFreelancersDetails, selectedFreelancer, mode, freelancerData, openedFromRequest, setFreelancerMode }: IAddFreelancerProps) => {
  const toast = useToastNotifier();
  // Delete is offered only once we know there are no payments.
  const hasPaymentHistory = useHasPaymentHistory(
    "freelancer",
    openedFromRequest ? undefined : selectedFreelancer?.ID,
  );
  const canDelete = hasPaymentHistory === false;
  const [freelancerName, setFreelancerName] = useState("");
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
  const [freelancerList, setFreelancerList] = useState<any[]>([]);
  const [showProceedPopup, setShowProceedPopup] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [existingAttachment, setExistingAttachment] = useState<any>(null);

  // Fills the form from the saved freelancer.
  const fillForm = (): void => {
    if (selectedFreelancer) {
      setFreelancerName(selectedFreelancer.FreelancerName || "");
      // Saved as a number or empty; the inputs and checks need text.
      setMobileNo(String(selectedFreelancer.MobileNumberf ?? ""));
      setEmailId(selectedFreelancer.EmailID || "");
      setChecked(!!selectedFreelancer.GSTFreelancer);
      setGstNumber(selectedFreelancer.GSTNumber || "");
      setAccountName(selectedFreelancer.AccountName || "");
      setBankName(selectedFreelancer.BankName || "");
      setBankAccNamo(selectedFreelancer.AccountNumber || "");
      setBankIfscCode(selectedFreelancer.IFSCCode || "");
      setAdditionalDetails(selectedFreelancer.AdditionalDetails || "");
      const selectedType = typeOfServices.find(
        (item) => item.name === selectedFreelancer.TypeOfservice,
      );
      setSelectedTypeOfServices(selectedType || null);
    }
  };

  useEffect(() => {
    fillForm();
  }, [selectedFreelancer, typeOfServices]);

  // Edit drops the changes and returns to view mode; Add closes the popup.
  const handleCancel = (): void => {
    if (mode !== "EDIT") {
      onClose();
      return;
    }
    fillForm();
    setAttachment(null);
    setFreelancerMode("VIEW");
  };

  useEffect(() => {
    const loadTypeOfService = async () => {
      const { data } = await fetchTypeOfService();
      if (data) {
        setTypeOfServices(data);
      } else {
        toast.error("Failed to load roles");
      }
    };
    loadTypeOfService();
  }, []);

  useEffect(() => {
    const loadFreelancers = async () => {
      const { data } = await fetchFreelancers(); // FreelancerDetails list
      if (data) setFreelancerList(data);
    };

    loadFreelancers();
  }, []);

  const generateFreelancerId = () => buildFreelancerId(freelancerList);

  const validateBeforeSubmit = (): boolean => {
    //freelancer name
    if (!freelancerName.trim()) {
      toast.warn("Please enter Freelancer Name");
      return false;
    }
    if (
      freelancerData.some(
        (item) =>
          item.FreelancerName?.trim().toLowerCase() ===
            freelancerName.trim().toLowerCase() &&
          item.ID !== selectedFreelancer?.ID,
      )
    ) {
      toast.warn("Freelancer Name already exists");
      return false;
    }
    // Mobile Number
    if (mobileNo.trim() && !/^\d{10}$/.test(mobileNo.trim())) {
      toast.warn("Please enter a valid Mobile Number");
      return false;
    }
    if (
      mobileNo.trim() &&
      freelancerData.some(
        (item) =>
          item.MobileNumberf?.toString() === mobileNo.trim() &&
          item.ID !== selectedFreelancer?.ID,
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
      freelancerData.some(
        (item) =>
          item.EmailID?.trim().toLowerCase() === emailId.trim().toLowerCase() &&
          item.ID !== selectedFreelancer?.ID,
      )
    ) {
      toast.warn("Email ID already exists");
      return false;
    }
    // GST Number - mandatory only when GST freelancer is checked
    if (checked && !gstNumber.trim()) {
      toast.warn("Please enter GST Number");
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (mode === "VIEW") return;

    if (!validateBeforeSubmit()) return;

    const payload = {
      FreelancerName: freelancerName,
      AccountNumber: bankAccNo,
      IFSCCode: bankIfscCode,
      MobileNumberf: mobileNo.trim() ? Number(mobileNo.trim()) : null,
      EmailID: emailId,
      AdditionalDetails: additionalDetails,
      GSTFreelancer: checked,
      GSTNumber: checked ? gstNumber : null,
      AccountName: accountName,
      BankName: bankName,
      TypeOfservice: selectedTypeOfServices?.name,
    };

    try {
      let itemId: number | null = null;

      if (mode === "EDIT" && selectedFreelancer) {
        // The services return a failed save instead of throwing it.
        const { error } = await updateFreelancer(selectedFreelancer.ID, payload);
        if (error) {
          toast.error("Failed to update freelancer");
          return;
        }
        itemId = selectedFreelancer.ID;
        toast.success("Freelancer updated successfully");
      } else {
        const res = await addNewFreelancer({
          ...payload,
          FreelancerID: generateFreelancerId(),
        });
        if (res.error) {
          toast.error("Failed to add freelancer");
          return;
        }

        itemId = res?.data?.data?.ID;
        toast.success("Freelancer added successfully");
      }

      if (attachment && itemId) {
        const { error } = await uploadFreelancerAttachment(itemId, attachment);
        if (error) {
          toast.error("Freelancer saved, but the attachment failed to upload");
        }
      }

      await fetchFreelancersDetails();
      onClose();
    } catch (err) {
      toast.error("Failed to save freelancer");
    }
  };

  useEffect(() => {
    const loadAttachments = async () => {
      if (!selectedFreelancer?.ID) return;

      try {
        const res = await getFreelancerAttachments(selectedFreelancer.ID);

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
  }, [selectedFreelancer]);

  const isViewMode = mode === "VIEW";

  const handleDeleteFreelancer = async () => {
    if (!selectedFreelancer) return;

    try {
      const { error } = await updateFreelancer(selectedFreelancer.ID, {
        IsDeleted: true,
      });
      if (error) {
        toast.error("Failed to delete freelancer");
        return;
      }

      toast.success("Freelancer deleted successfully");

      setShowProceedPopup(false);
      fetchFreelancersDetails(); // refresh table
      onClose(); // close modal
    } catch (error) {
      toast.error("Failed to delete Freelancer");
    }
  };

  return {
    freelancerName,
    setFreelancerName,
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
    handleSubmit,
    isViewMode,
    handleDeleteFreelancer,
    canDelete,
    handleCancel,
  };
};

export default useAddFreelancer;
