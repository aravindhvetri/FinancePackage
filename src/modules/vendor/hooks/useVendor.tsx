/* eslint-disable @typescript-eslint/no-floating-promises */
import { VendorMode } from "../entities/types";
import { VENDOR_TYPE_OPTIONS } from "../entities/constants";
import { useState, useEffect } from "react";
import {
  setSearch as setSearchFilter,
  setTypeOfService as setTypeOfServiceFilter,
  setActiveStatus as setActiveStatusFilter,
  resetVendorFilters,
} from "../../../redux/features/VendorFilterSlice";
import { useFilterSetter, useModuleFilters } from "../../../shared/hooks/useModuleFilters";
import { useNavigate } from "react-router-dom";
import { constants } from "../../../config/constants";
import { ICommonPageProps, IVendorData } from "../../../types/Types";
import { fetchVendors, updateVendor } from "../services/VendorServices";
import { useToastNotifier } from "../../../context/ToastContext";

// Data and state layer for Vendor.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useVendor = (_props: ICommonPageProps) => {
  const navigate = useNavigate();
  const toast = useToastNotifier();

  const onOpenPaymentHistory = (_type: "vendor", id: number): void => {
    navigate(
      `${constants.RoutePaths.Vendor}/${id}/${constants.RoutePaths.PayeePaymentHistory}`,
    );
  };

  const filters = useModuleFilters(
    (state) => state.VendorFilter,
    resetVendorFilters,
  );

  const selectedTypeOfService = filters.typeOfService;
  const setSelectedTypeOfService = useFilterSetter(setTypeOfServiceFilter);
  const selectedActiceVendor = filters.activeStatus;
  const setSelectedActiceVendor = useFilterSetter(setActiveStatusFilter);
  const searchText = filters.search;
  const setSearchText = useFilterSetter(setSearchFilter);
  const [vendorData, setVendorData] = useState<IVendorData[]>([]);
  const [vendorDataLoading, setVendorDataLoading] = useState<boolean>(false);
  const [vendorMode, setVendorMode] = useState<VendorMode>("ADD");
  const [selectedVendor, setSelectedVendor] = useState<IVendorData | null>(null);
  const [showVendorModal, setShowVendorModal] = useState(false);

  const [filteredVendorData, setFilteredVendorData] = useState<IVendorData[]>(
    [],
  );

  const typeOfServiceOptions = VENDOR_TYPE_OPTIONS;

  function applyFilters(data: IVendorData[]): IVendorData[] {
    let filtered = data;

    // Type of service
    if (selectedTypeOfService !== "All") {
      filtered = filtered.filter(
        (item) => item.TypeOfservice === selectedTypeOfService,
      );
    }

    // Active / Inactive filter
    if (selectedActiceVendor === "Active") {
      filtered = filtered.filter((item) => item.ActiveStatus === true);
    }

    if (selectedActiceVendor === "Inactive") {
      filtered = filtered.filter((item) => item.ActiveStatus === false);
    }

    if (searchText) {
      const search = searchText.toLowerCase();

      filtered = filtered.filter((item) => {
        return (
          item.VendorName?.toString().toLowerCase().includes(search) ||
          item.VendorID?.toString().includes(search) ||
          item.EmailID?.toString().toLowerCase().includes(search)
        );
      });
    }

    return filtered;
  }

  useEffect(() => {
    const filtered = applyFilters(vendorData);
    setFilteredVendorData(filtered);
  }, [vendorData, selectedTypeOfService, selectedActiceVendor, searchText]);

  const fetchVendorsDetails = async () => {
    setVendorDataLoading(true);
    try {
      const { data } = await fetchVendors();

      console.log(data);

      if (data) {
        const filtered = data.filter((item) => item.IsDeleted !== true);
        setVendorData(filtered);
      } else {
        console.error("No data returned from fetchVendorDetails");
      }
    } catch (error) {
      console.error("Error fetchVendorDetails:", error);
    } finally {
      setVendorDataLoading(false);
    }
  };

  useEffect(() => {
    fetchVendorsDetails();
  }, []);

  const onAddNewVendorClick = () => {
    setVendorMode("ADD");
    setSelectedVendor(null);
    setShowVendorModal(true);
  };

  const onToggleChange = async (rowData: IVendorData, value: boolean) => {
    // The service returns a failed save instead of throwing it.
    const { error } = await updateVendor(rowData.Id, {
      ActiveStatus: value,
    });

    if (error) {
      toast.error("Failed to update active status");
      return;
    }

    // Update UI instantly (optional but good UX)
    setVendorData((prev) =>
      prev.map((item) =>
        item.Id === rowData.Id ? { ...item, ActiveStatus: value } : item,
      ),
    );

    // If using filtered data
    setFilteredVendorData((prev) =>
      prev.map((item) =>
        item.Id === rowData.Id ? { ...item, ActiveStatus: value } : item,
      ),
    );

    toast.success(
      `Vendor ${value ? "activated" : "deactivated"} successfully`,
    );
  };

  return {
    onOpenPaymentHistory,
    selectedTypeOfService,
    setSelectedTypeOfService,
    selectedActiceVendor,
    setSelectedActiceVendor,
    searchText,
    setSearchText,
    vendorData,
    vendorDataLoading,
    vendorMode,
    setVendorMode,
    selectedVendor,
    setSelectedVendor,
    showVendorModal,
    setShowVendorModal,
    filteredVendorData,
    typeOfServiceOptions,
    fetchVendorsDetails,
    onAddNewVendorClick,
    onToggleChange,
  };
};

export default useVendor;
