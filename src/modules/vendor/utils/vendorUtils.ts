import { VENDOR_ID_PREFIX } from "../entities/constants";

// Generates the next vendor ID from the latest vendor record.
export const buildVendorId = (vendorList: any[]): string => {
  if (!vendorList.length) return `${VENDOR_ID_PREFIX}001`;

  const lastVendor = vendorList
    .filter((v) => v.VendorID)
    .sort((a, b) => b.ID - a.ID)[0];

  if (!lastVendor?.VendorID) return `${VENDOR_ID_PREFIX}001`;

  const lastNumber = parseInt(lastVendor.VendorID.substring(3), 10);
  return `${VENDOR_ID_PREFIX}${String(lastNumber + 1).padStart(3, "0")}`;
};
