import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface IApproverSettingsState {
  financeGrpId: string;
  managerGrpId: string;
  ceoEmail: string;
}

const initialState: IApproverSettingsState = {
  financeGrpId: "",
  managerGrpId: "",
  ceoEmail: "",
};

// Holds the approver values entered in the web part property pane.
const ApproverSettingsSlice = createSlice({
  name: "ApproverSettings",
  initialState,
  reducers: {
    setApproverSettings: (
      _state,
      action: PayloadAction<IApproverSettingsState>,
    ) => action.payload,
  },
});

export const { setApproverSettings } = ApproverSettingsSlice.actions;
export default ApproverSettingsSlice.reducer;
