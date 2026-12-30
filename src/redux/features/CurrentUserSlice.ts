import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { IUserCommon } from "../../types/Types";

export interface ICurrentUserState {
  user: IUserCommon | null;
}

const initialState: ICurrentUserState = {
  user: null,
};

// Holds the signed-in user.
const CurrentUserSlice = createSlice({
  name: "CurrentUser",
  initialState,
  reducers: {
    setCurrentUser: (state, action: PayloadAction<IUserCommon>) => {
      state.user = action.payload;
    },
  },
});

export const { setCurrentUser } = CurrentUserSlice.actions;
export default CurrentUserSlice.reducer;
