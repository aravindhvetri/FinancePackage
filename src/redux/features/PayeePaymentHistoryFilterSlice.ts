import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { IPaginatorInfo } from "../../types/Types";
import { constants } from "../../config/constants";

export interface IPayeePaymentHistoryFilterState {
  search: string;
  month: number | null;
  year: number | null;
  paginatorRows: IPaginatorInfo;
}

// Builds the default filter state.
const createInitialState = (): IPayeePaymentHistoryFilterState => ({
  search: "",
  month: null,
  year: null,
  paginatorRows: { ...constants.DefaultPaginatorRows },
});

// Filter state for the PayeePaymentHistory list.
const PayeePaymentHistoryFilterSlice = createSlice({
  name: "PayeePaymentHistoryFilter",
  initialState: createInitialState(),
  reducers: {
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    setMonth: (state, action: PayloadAction<number | null>) => {
      state.month = action.payload;
    },
    setYear: (state, action: PayloadAction<number | null>) => {
      state.year = action.payload;
    },
    setPaginatorRows: (state, action: PayloadAction<IPaginatorInfo>) => {
      state.paginatorRows = action.payload;
    },
    resetPayeePaymentHistoryFilters: () => createInitialState(),
  },
});

export const {
  setSearch,
  setMonth,
  setYear,
  setPaginatorRows,
  resetPayeePaymentHistoryFilters,
} = PayeePaymentHistoryFilterSlice.actions;
export default PayeePaymentHistoryFilterSlice.reducer;
