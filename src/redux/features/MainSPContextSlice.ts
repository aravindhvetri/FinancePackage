import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface IMainSPContextState {
  value: any;
}

const initialState: IMainSPContextState = {
  value: null,
};

// Holds the SPFx web part context.
const MainSPContextSlice = createSlice({
  name: "MainSPContext",
  initialState,
  reducers: {
    setMainSPContext: (state, action: PayloadAction<any>) => {
      state.value = action.payload;
    },
  },
});

export const { setMainSPContext } = MainSPContextSlice.actions;
export default MainSPContextSlice.reducer;
