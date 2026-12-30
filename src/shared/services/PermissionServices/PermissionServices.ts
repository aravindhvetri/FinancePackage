import { constants } from "../../../config/constants";

// Resolves the roles of the current user. Every user of this web part has finance access.
export const getUserRoles = (): string[] => [constants.ModuleRoles.FinanceTeam];
