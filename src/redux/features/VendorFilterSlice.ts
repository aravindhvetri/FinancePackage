import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { IPaginatorInfo } from "../../types/Types";
import { constants } from "../../config/constants";

export interface IVendorFilterState {
  search: string;
  typeOfService: string;
  activeStatus: string;
  paginatorRows: IPaginatorInfo;
}

// Builds the default filter state.
const createInitialState = (): IVendorFilterState => ({
  search: "",
  typeOfService: "All",
  activeStatus: "Active",
  paginatorRows: { ...constants.DefaultPaginatorRows },
});

// Filter state for the Vendor list.
const VendorFilterSlice = createSlice({
  name: "VendorFilter",
  initialState: createInitialState(),
  reducers: {
    setSearch: (state, action: PayloadAction<string>) => {
      state.search = action.payload;
    },
    setTypeOfService: (state, action: PayloadAction<string>) => {
      state.typeOfService = action.payload;
    },
    setActiveStatus: (state, action: PayloadAction<string>) => {
      state.activeStatus = action.payload;
    },
    setPaginatorRows: (state, action: PayloadAction<IPaginatorInfo>) => {
      state.paginatorRows = action.payload;
    },
    resetVendorFilters: () => createInitialState(),
  },
});

export const {
  setSearch,
  setTypeOfService,
  setActiveStatus,
  setPaginatorRows,
  resetVendorFilters,
} = VendorFilterSlice.actions;
export default VendorFilterSlice.reducer;
