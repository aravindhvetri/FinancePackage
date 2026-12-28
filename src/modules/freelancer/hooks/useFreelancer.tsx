/* eslint-disable @typescript-eslint/no-floating-promises */
import { FreelancerMode } from "../entities/types";
import { FREELANCER_TYPE_OPTIONS } from "../entities/constants";
import { useState, useEffect } from "react";
import {
  setSearch as setSearchFilter,
  setTypeOfService as setTypeOfServiceFilter,
  setActiveStatus as setActiveStatusFilter,
  resetFreelancerFilters,
} from "../../../redux/features/FreelancerFilterSlice";
import { useFilterSetter, useModuleFilters } from "../../../shared/hooks/useModuleFilters";
import { useNavigate } from "react-router-dom";
import { constants } from "../../../config/constants";
import { ICommonPageProps, IFreelancerData } from "../../../types/Types";
import { fetchFreelancers, updateFreelancer } from "../services/FreelancerServices";
import { useToastNotifier } from "../../../context/ToastContext";

// Data and state layer for Freelancer.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useFreelancer = (_props: ICommonPageProps) => {
  const navigate = useNavigate();
  const toast = useToastNotifier();

  const onOpenPaymentHistory = (_type: "freelancer", id: number): void => {
    navigate(
      `${constants.RoutePaths.Freelancer}/${id}/${constants.RoutePaths.PayeePaymentHistory}`,
    );
  };

  const filters = useModuleFilters(
    (state) => state.FreelancerFilter,
    resetFreelancerFilters,
  );

  const selectedTypeOfService = filters.typeOfService;
  const setSelectedTypeOfService = useFilterSetter(setTypeOfServiceFilter);
  const selectedActiceFreelancer = filters.activeStatus;
  const setSelectedActiceFreelancer = useFilterSetter(setActiveStatusFilter);
  const searchText = filters.search;
  const setSearchText = useFilterSetter(setSearchFilter);
  const [freelancerData, setFreelancerData] = useState<IFreelancerData[]>([]);

  const [freelancerDataLoading, setFreelancerDataLoading] =
    useState<boolean>(false);

  const [freelancerMode, setFreelancerMode] = useState<FreelancerMode>("ADD");

  const [selectedFreelancer, setSelectedFreelancer] =
    useState<IFreelancerData | null>(null);

  const [showFreelancerModal, setShowFreelancerModal] = useState(false);

  const [filteredFreelancerData, setFilteredFreelancerData] = useState<
    IFreelancerData[]
  >([]);

  const typeOfServiceOptions = FREELANCER_TYPE_OPTIONS;

  function applyFilters(data: IFreelancerData[]): IFreelancerData[] {
    let filtered = data;

    // Type of service
    if (selectedTypeOfService !== "All") {
      filtered = filtered.filter(
        (item) => item.TypeOfservice === selectedTypeOfService,
      );
    }

    // Active / Inactive filter
    if (selectedActiceFreelancer === "Active") {
      filtered = filtered.filter((item) => item.ActiveStatus === true);
    }

    if (selectedActiceFreelancer === "Inactive") {
      filtered = filtered.filter((item) => item.ActiveStatus === false);
    }

    if (searchText) {
      const search = searchText.toLowerCase();

      filtered = filtered.filter((item) => {
        return (
          item.FreelancerName?.toString().toLowerCase().includes(search) ||
          item.FreelancerID?.toString().includes(search) ||
          item.EmailID?.toString().toLowerCase().includes(search) ||
          item.GSTNumber?.toString().toLowerCase().includes(search) ||
          item.MobileNumberf?.toString().includes(search) ||
          item.BankName?.toString().toLowerCase().includes(search) ||
          item.AccountNumber?.toString().includes(search) ||
          item.IFSCCode?.toString().toLowerCase().includes(search)
        );
      });
    }

    return filtered;
  }

  useEffect(() => {
    const filtered = applyFilters(freelancerData);
    setFilteredFreelancerData(filtered);
  }, [
    freelancerData,
    selectedTypeOfService,
    selectedActiceFreelancer,
    searchText,
  ]);

  const fetchFreelancersDetails = async () => {
    setFreelancerDataLoading(true);
    try {
      const { data } = await fetchFreelancers();
      if (data) {
        const filtered = data.filter((item) => item.IsDeleted !== true);
        setFreelancerData(filtered);
      } else {
        console.error("No data returned from fetchFreelancerDetails");
      }
    } catch (error) {
      console.error("Error fetchFreelancerDetails:", error);
    } finally {
      setFreelancerDataLoading(false);
    }
  };

  useEffect(() => {
    fetchFreelancersDetails();
  }, []);

  const onAddNewFreelancerClick = () => {
    setFreelancerMode("ADD");
    setSelectedFreelancer(null);
    setShowFreelancerModal(true);
  };

  const onToggleChange = async (rowData: IFreelancerData, value: boolean) => {
    // The service returns a failed save instead of throwing it.
    const { error } = await updateFreelancer(rowData.Id, {
      ActiveStatus: value,
    });

    if (error) {
      toast.error("Failed to update active status");
      return;
    }

    // Update UI instantly (optional but good UX)
    setFreelancerData((prev) =>
      prev.map((item) =>
        item.Id === rowData.Id ? { ...item, ActiveStatus: value } : item,
      ),
    );

    // If using filtered data
    setFilteredFreelancerData((prev) =>
      prev.map((item) =>
        item.Id === rowData.Id ? { ...item, ActiveStatus: value } : item,
      ),
    );

    toast.success(
      `Freelancer ${value ? "activated" : "deactivated"} successfully`,
    );
  };

  return {
    onOpenPaymentHistory,
    selectedTypeOfService,
    setSelectedTypeOfService,
    selectedActiceFreelancer,
    setSelectedActiceFreelancer,
    searchText,
    setSearchText,
    freelancerData,
    freelancerDataLoading,
    freelancerMode,
    setFreelancerMode,
    selectedFreelancer,
    setSelectedFreelancer,
    showFreelancerModal,
    setShowFreelancerModal,
    filteredFreelancerData,
    typeOfServiceOptions,
    fetchFreelancersDetails,
    onAddNewFreelancerClick,
    onToggleChange,
  };
};

export default useFreelancer;
