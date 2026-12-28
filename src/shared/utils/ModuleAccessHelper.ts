import { constants } from "../../config/constants";
import { ModuleKey } from "../../types/Types";

// Returns true when the active role may access the module.
export const hasModuleAccess = (
  moduleKey: ModuleKey | string,
  activeRole: string,
): boolean =>
  constants.ModuleAccessMap[moduleKey as ModuleKey]?.includes(activeRole) ??
  false;

// Returns the path of the first module the role can access.
export const getFirstAccessibleModulePath = (
  moduleOrder: { key: ModuleKey | string; path: string }[],
  activeRole: string,
): string | undefined =>
  moduleOrder.find((module) => hasModuleAccess(module.key, activeRole))?.path;
