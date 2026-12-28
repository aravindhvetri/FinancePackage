import { useCallback, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../redux/store/store";
import { setMainSPContext } from "../../redux/features/MainSPContextSlice";
import { setCurrentUser } from "../../redux/features/CurrentUserSlice";
import { setActiveRole, setSessionData } from "../../redux/features/DataSlice";
import { getUserRoles } from "../services/PermissionServices/PermissionServices";
import { getNavItems } from "../utils/NavHelper";
import { resetAllModuleFilters } from "../utils/resetModuleFilters";

interface IUseUserRoleSessionReturn {
  isPageLoaded: boolean;
  activeRole: string;
  hasAnyAccess: boolean;
  initializeUserSession: (context: any) => void;
  handleRoleChange: (role: string) => void;
}

// Initialises the user session and resolves the active role.
export const useUserRoleSession = (): IUseUserRoleSessionReturn => {
  const dispatch = useAppDispatch();
  const activeRole = useAppSelector((state) => state.Data.activeRole);
  const [isPageLoaded, setIsPageLoaded] = useState(false);

  const initializeUserSession = useCallback(
    (context: any): void => {
      const user = context.pageContext.user;
      const userId = context.pageContext.legacyPageContext?.userId;
      const roleOptions = getUserRoles();

      dispatch(setMainSPContext(context));
      dispatch(
        setCurrentUser({
          id: userId,
          name: user.displayName,
          email: user.email,
        }),
      );
      dispatch(
        setSessionData({
          userId,
          roleOptions,
          activeRole: roleOptions[0] ?? "",
        }),
      );
      setIsPageLoaded(true);
    },
    [dispatch],
  );

  const handleRoleChange = useCallback(
    (role: string): void => {
      resetAllModuleFilters(dispatch);
      dispatch(setActiveRole(role));
    },
    [dispatch],
  );

  return {
    isPageLoaded,
    activeRole,
    hasAnyAccess: getNavItems(activeRole).length > 0,
    initializeUserSession,
    handleRoleChange,
  };
};
