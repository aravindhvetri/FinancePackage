import { configureStore } from "@reduxjs/toolkit";
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import MainSPContextSlice from "../features/MainSPContextSlice";
import CurrentUserSlice from "../features/CurrentUserSlice";
import DataSlice from "../features/DataSlice";
import DashboardFilterSlice from "../features/DashboardFilterSlice";
import VendorFilterSlice from "../features/VendorFilterSlice";
import FreelancerFilterSlice from "../features/FreelancerFilterSlice";
import ReadyForPaymentFilterSlice from "../features/ReadyForPaymentFilterSlice";
import PaymentHistoryFilterSlice from "../features/PaymentHistoryFilterSlice";
import PayeePaymentHistoryFilterSlice from "../features/PayeePaymentHistoryFilterSlice";
import ApproverSettingsSlice from "../features/ApproverSettingsSlice";

export const store = configureStore({
  reducer: {
    MainSPContext: MainSPContextSlice,
    CurrentUser: CurrentUserSlice,
    Data: DataSlice,
    ApproverSettings: ApproverSettingsSlice,
    DashboardFilter: DashboardFilterSlice,
    VendorFilter: VendorFilterSlice,
    FreelancerFilter: FreelancerFilterSlice,
    ReadyForPaymentFilter: ReadyForPaymentFilterSlice,
    PaymentHistoryFilter: PaymentHistoryFilterSlice,
    PayeePaymentHistoryFilter: PayeePaymentHistoryFilterSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = (): AppDispatch => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
