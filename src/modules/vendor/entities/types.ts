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
  // Opened from Add New Request: no delete.
  openedFromRequest?: boolean;
  // False hides the edit icon. Shown by default.
  canEdit?: boolean;
}

export type VendorMode = "ADD" | "VIEW" | "EDIT";
