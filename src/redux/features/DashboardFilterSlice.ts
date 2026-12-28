import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { IPaginatorInfo } from "../../types/Types";
import { IStatusData, IPaymentTypeData } from "../../types/Types";
import { constants } from "../../config/constants";

export interface IDashboardFilterState {
  search: string;
  status: IStatusData | null;
  paymentType: IPaymentTypeData | null;
  requestedBy: string | null;
  showFlaggedOnly: boolean;
  paginatorRows: IPaginatorInfo;
}

// Builds the default filter state.
const createInitialState = (): IDashboardFilterState => ({
  search: "",
  status: null,
  paymentType: null,
  requestedBy: null,
  showFlaggedOnly: false,
  paginatorRows: { ...constants.DefaultPaginatorRows },
});

// Filter state for the Dashboard list.
const DashboardFilterSlice = createSlice({
  name: "DashboardFilter",
  initialState: createInitialState(),
  reducers: {
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    setStatus: (state, action: PayloadAction<IStatusData | null>) => {
      state.status = action.payload;
    },
    setPaymentType: (state, action: PayloadAction<IPaymentTypeData | null>) => {
      state.paymentType = action.payload;
    },
    setRequestedBy: (state, action: PayloadAction<string | null>) => {
      state.requestedBy = action.payload;
    },
    setShowFlaggedOnly: (state, action: PayloadAction<boolean>) => {
      state.showFlaggedOnly = action.payload;
    },
    setPaginatorRows: (state, action: PayloadAction<IPaginatorInfo>) => {
      state.paginatorRows = action.payload;
    },
    resetDashboardFilters: () => createInitialState(),
  },
});

export const {
  setSearch,
  setStatus,
  setPaymentType,
  setRequestedBy,
  setShowFlaggedOnly,
  setPaginatorRows,
  resetDashboardFilters,
} = DashboardFilterSlice.actions;
export default DashboardFilterSlice.reducer;
