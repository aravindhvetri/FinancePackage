import { IVendorData } from "../../../types/Types";
import SPServices from "../SPServices/SPServices";
import { constants } from "../../../config/constants";

export const fetchVendors = async () => {
  try {
    const result = await SPServices.SPReadItems<IVendorData>({
      Listname: constants.ListName.VendorDetails,
      Select: "*,Author/EMail,Author/Title,Author/Id",
      //Filter: "IsDeleted ne 1",
      Expand: "Author",
      Topcount: 100,
      Orderby: "ID",
      Orderbydecorasc: false,
    });

    return {
      data: result,
    };
  } catch (error) {
    console.error("Error fetching payment requests:", error);
    return {
      error: error,
    };
  }
};

export const fetchTypeOfService = async () => {
  try {
    const response: any = await SPServices.SPGetChoices({
      Listname: constants.ListName.VendorDetails,
      FieldName: "TypeOfservice", // ensure it's the internal name
    });

    // Format for PrimeReact dropdown
    const types = response.Choices.map((choice: string) => ({
      name: choice,
      code: choice,
    }));

    return { data: types };
  } catch (error) {
    console.error("Error fetching type choices:", error);
    return { error };
  }
};

export const addNewVendor = async (newItem: any) => {
  try {
    const response = await SPServices.SPAddItem({
      Listname: constants.ListName.VendorDetails,
      RequestJSON: newItem,
    });

    return {
      data: response,
    };
  } catch (error) {
    console.error("Error adding new vendor:", error);
    return {
      error: error,
    };
  }
};

export const updateVendor = async (
  itemId: number,
  updatedItem: any
) => {
  try {
    const response = await SPServices.SPUpdateItem({
      Listname: constants.ListName.VendorDetails, // Your SP List Name
      ID: itemId,
      RequestJSON: updatedItem,
    });

    return { data: response };
  } catch (error) {
    console.error("Error updating vendor request:", error);
    return { error };
  }
};

export const uploadVendorAttachment = async (
  itemId: number,
  file: File
) => {
  try {
    const response = await SPServices.SPAddAttachment({
      ListName: constants.ListName.VendorDetails,
      ListID: itemId,
      FileName: file.name,
      Attachments: file, // ⚠️ must support binary
    });

    return { data: response };
  } catch (error) {
    console.error("Error uploading attachment:", error);
    return { error };
  }
};

export const getVendorAttachments = async (itemId: number) => {
  try {
    const response = await SPServices.SPGetAttachments({
      Listname: constants.ListName.VendorDetails,
      ID: itemId,
    });

    return { data: response };
  } catch (error) {
    console.error("Error fetching vendor attachments:", error);
    return { error };
  }
};