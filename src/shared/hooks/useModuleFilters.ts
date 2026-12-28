import { useCallback, useEffect } from "react";
import { ActionCreatorWithPayload, ActionCreatorWithoutPayload } from "@reduxjs/toolkit";
import { RootState, useAppDispatch, useAppSelector } from "../../redux/store/store";

// Reads a module filter slice and clears it when the page is left.
export const useModuleFilters = <T>(
  selector: (state: RootState) => T,
  resetAction: ActionCreatorWithoutPayload,
): T => {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selector);

  useEffect(
    () => () => {
      dispatch(resetAction());
    },
    [dispatch, resetAction],
  );

  return filters;
};

// Returns a setter that dispatches a filter action.
export const useFilterSetter = <V>(
  action: ActionCreatorWithPayload<V>,
): ((value: V) => void) => {
  const dispatch = useAppDispatch();
  return useCallback(
    (value: V) => {
      dispatch(action(value));
    },
    [dispatch, action],
  );
};
