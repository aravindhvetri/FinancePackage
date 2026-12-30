import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface IDataState {
  userId: number | null;
  roleOptions: string[];
  activeRole: string;
}

const initialState: IDataState = {
  userId: null,
  roleOptions: [],
  activeRole: "",
};

// Holds session role information.
const DataSlice = createSlice({
  name: "Data",
  initialState,
  reducers: {
    setSessionData: (_state, action: PayloadAction<IDataState>) =>
      action.payload,
    setActiveRole: (state, action: PayloadAction<string>) => {
      state.activeRole = action.payload;
    },
  },
});

export const { setSessionData, setActiveRole } = DataSlice.actions;
export default DataSlice.reducer;
