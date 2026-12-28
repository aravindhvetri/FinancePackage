import { graph } from "@pnp/graph/presets/all";
import { constants } from "../../../config/constants";

// Loads the members of the manager group from Microsoft Graph.
export const getManagerGroupMembers = async (): Promise<any[]> =>
  await graph.groups.getById(constants.ManagerGroupId).members();
