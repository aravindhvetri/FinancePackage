import SPServices from "../../../shared/services/SPServices/SPServices";
import { constants } from "../../../config/constants";

export {
  fetchPaymentRequests,
  fetchRequestPayment,
  fetchStatus,
  fetchPaymentType,
  updateRequest,
  addPaymentTypeChoice,
  addNewCategory,
  addNewSubCategory,
  fetchCategoryChoices,
  fetchProjectTags,
  addNewRequest,
  createPaymentRequestFolder,
  uploadPaymentRequestAttachment,
  fetchDepartmentChoices,
  fetchEntityChoices,
  getRequestAttachments,
  deleteMyRequest,
  deleteRequestAttachment,
  fetchFTActionChoices,
  fetchAccountChoices,
  updateRequestPaymentDetails,
  addNewRequestPaymentDetails,
} from "../../../shared/services/PaymentRequestServices/PaymentRequestServices";
export { fetchVendors } from "../../../shared/services/VendorServices/VendorServices";
export { fetchFreelancers } from "../../../shared/services/FreelancerServices/FreelancerServices";
export {
  fetchMainCategories,
  fetchSubCategories,
} from "../../../shared/services/CategoryServices/CategoryServices";
export { fetchCurrencies } from "../../../shared/services/CurrencyServices/CurrencyServices";
export { getManagerGroupMembers } from "../../../shared/services/GroupsServices/GroupsServices";

// Loads recent request IDs used to generate the next request ID.
export const fetchRecentRequestIds = async (prefix: string): Promise<any[]> =>
  await SPServices.SPReadItems<any>({
    Listname: constants.ListName.PaymentRequestDetails,
    Select: "ID,RequestID,Created",
    Filter: `substringof('${prefix}', RequestID)`,
    Orderby: "Created",
    Orderbydecorasc: false,
    Topcount: 50,
  });

// Saves edited request details.
export const saveRequestInfo = async (
  itemId: number,
  payload: object,
): Promise<any> =>
  await SPServices.SPUpdateItem({
    Listname: constants.ListName.PaymentRequestDetails,
    ID: itemId,
    RequestJSON: payload,
  });
