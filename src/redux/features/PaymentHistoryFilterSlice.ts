import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { IPaginatorInfo } from "../../types/Types";
import { constants } from "../../config/constants";

export interface IPaymentHistoryFilterState {
  search: string;
  month: number;
  year: number;
  paginatorRows: IPaginatorInfo;
}

// Builds the default filter state.
const createInitialState = (): IPaymentHistoryFilterState => ({
  search: "",
  month: new Date().getMonth() + 1,
  year: new Date().getFullYear(),
  paginatorRows: { ...constants.DefaultPaginatorRows },
});

// Filter state for the PaymentHistory list.
const PaymentHistoryFilterSlice = createSlice({
  name: "PaymentHistoryFilter",
  initialState: createInitialState(),
  reducers: {
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    setMonth: (state, action: PayloadAction<number>) => {
      state.month = action.payload;
    },
    setYear: (state, action: PayloadAction<number>) => {
      state.year = action.payload;
    },
    setPaginatorRows: (state, action: PayloadAction<IPaginatorInfo>) => {
      state.paginatorRows = action.payload;
    },
    resetPaymentHistoryFilters: () => createInitialState(),
  },
});

export const {
  setSearch,
  setMonth,
  setYear,
  setPaginatorRows,
  resetPaymentHistoryFilters,
} = PaymentHistoryFilterSlice.actions;
export default PaymentHistoryFilterSlice.reducer;
