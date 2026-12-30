import { constants } from "../../config/constants";
import { INavItem } from "../../types/Types";
import { hasModuleAccess } from "./ModuleAccessHelper";

// Builds the sidebar items available to the active role.
export const getNavItems = (activeRole: string): INavItem[] => {
  const navItems =
    activeRole === constants.ModuleRoles.FinanceTeam
      ? constants.FinanceTeamNavItems
      : [];
  return navItems.filter((item) => hasModuleAccess(item.key, activeRole));
};

// Returns true when the current path belongs to the nav item.
export const isNavItemActive = (item: INavItem, pathname: string): boolean =>
  item.activePaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
