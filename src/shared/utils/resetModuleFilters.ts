import type { AppDispatch } from "../../redux/store/store";
import { constants } from "../../config/constants";
import { resetDashboardFilters } from "../../redux/features/DashboardFilterSlice";
import { resetVendorFilters } from "../../redux/features/VendorFilterSlice";
import { resetFreelancerFilters } from "../../redux/features/FreelancerFilterSlice";
import { resetReadyForPaymentFilters } from "../../redux/features/ReadyForPaymentFilterSlice";
import { resetPaymentHistoryFilters } from "../../redux/features/PaymentHistoryFilterSlice";
import { resetPayeePaymentHistoryFilters } from "../../redux/features/PayeePaymentHistoryFilterSlice";

// Resets every module filter slice.
export const resetAllModuleFilters = (dispatch: AppDispatch): void => {
  dispatch(resetDashboardFilters());
  dispatch(resetVendorFilters());
  dispatch(resetFreelancerFilters());
  dispatch(resetReadyForPaymentFilters());
  dispatch(resetPaymentHistoryFilters());
  dispatch(resetPayeePaymentHistoryFilters());
};

// Resets the filters of the module opened from the sidebar.
export const resetFiltersForNavKey = (
  dispatch: AppDispatch,
  navKey: string,
): void => {
  switch (navKey) {
    case constants.ModuleKeys.Dashboard:
      dispatch(resetDashboardFilters());
      break;
    case constants.ModuleKeys.Vendor:
      dispatch(resetVendorFilters());
      break;
    case constants.ModuleKeys.Freelancer:
      dispatch(resetFreelancerFilters());
      break;
    case constants.ModuleKeys.ReadyForPayment:
      dispatch(resetReadyForPaymentFilters());
      break;
    case constants.ModuleKeys.PaymentHistory:
      dispatch(resetPaymentHistoryFilters());
      break;
    default:
      break;
  }
};
