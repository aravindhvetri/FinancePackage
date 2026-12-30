import SPServices from "../../../shared/services/SPServices/SPServices";
import { constants } from "../../../config/constants";

export {
  fetchPaymentRequests,
  fetchRequestPayment,
  completeBulkPayment,
  fetchAccountChoices,
} from "../../../shared/services/PaymentRequestServices/PaymentRequestServices";

// Marks a request as completed after a bulk payment.
export const markRequestCompleted = async (
  itemId: number,
  payload: object,
): Promise<any> =>
  await SPServices.SPUpdateItem({
    Listname: constants.ListName.PaymentRequestDetails,
    ID: itemId,
    RequestJSON: payload,
  });
