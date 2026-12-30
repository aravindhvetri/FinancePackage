import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { IPaginatorInfo } from "../../types/Types";
import { constants } from "../../config/constants";

export interface IReadyForPaymentFilterState {
  search: string;
  category: string;
  paginatorRows: IPaginatorInfo;
}

// Builds the default filter state.
const createInitialState = (): IReadyForPaymentFilterState => ({
  search: "",
  category: "All",
  paginatorRows: { ...constants.DefaultPaginatorRows },
});

// Filter state for the ReadyForPayment list.
const ReadyForPaymentFilterSlice = createSlice({
  name: "ReadyForPaymentFilter",
  initialState: createInitialState(),
  reducers: {
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    setCategory: (state, action: PayloadAction<string>) => {
      state.category = action.payload;
    },
    setPaginatorRows: (state, action: PayloadAction<IPaginatorInfo>) => {
      state.paginatorRows = action.payload;
    },
    resetReadyForPaymentFilters: () => createInitialState(),
  },
});

export const {
  setSearch,
  setCategory,
  setPaginatorRows,
  resetReadyForPaymentFilters,
} = ReadyForPaymentFilterSlice.actions;
export default ReadyForPaymentFilterSlice.reducer;
