import { IVendorData } from "../../../types/Types";

export interface IAddVendorProps {
  context: any;
  fetchVendorsDetails: any;
  onAddNewVendorClick: () => void;
  onClose: () => void;
  mode: VendorMode;
  selectedVendor: IVendorData | null;
  setVendorMode: (mode: VendorMode) => void;
  vendorData: IVendorData[];
}

export type VendorMode = "ADD" | "VIEW" | "EDIT";
