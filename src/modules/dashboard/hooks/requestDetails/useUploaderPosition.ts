import { useCallback, useEffect, useState } from "react";
import { constants } from "../../../../config/constants";
import { useAppSelector } from "../../../../redux/store/store";
import { getGroupMemberEmails } from "../../../../shared/services/GroupsServices/GroupsServices";

interface IGroupEmails {
  // null while loading, or when the group could not be read.
  finance: string[] | null;
  manager: string[] | null;
}

// Returns a function that gives the position of an attachment's uploader.
const useUploaderPosition = (): ((email?: string) => string) => {
  const context = useAppSelector((state) => state.MainSPContext.value);
  const { financeGrpId, managerGrpId, ceoEmail } = useAppSelector(
    (state) => state.ApproverSettings,
  );
  const [groups, setGroups] = useState<IGroupEmails>({
    finance: null,
    manager: null,
  });

  useEffect(() => {
    let isActive = true;

    // A group that is not configured simply has no members.
    const loadEmails = async (groupId: string): Promise<string[] | null> => {
      if (!groupId) return [];
      const response = await getGroupMemberEmails(context, groupId);
      return response.data ?? null;
    };

    const loadGroups = async (): Promise<void> => {
      const [finance, manager] = await Promise.all([
        loadEmails(financeGrpId),
        loadEmails(managerGrpId),
      ]);
      if (isActive) setGroups({ finance, manager });
    };

    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    loadGroups();

    return () => {
      isActive = false;
    };
  }, [context, financeGrpId, managerGrpId]);

  return useCallback(
    (email?: string): string => {
      const uploader = email?.toLowerCase() || "";

      if (uploader && uploader === ceoEmail.toLowerCase()) {
        return constants.UploaderPosition.CEO;
      }
      if (groups.finance?.includes(uploader)) {
        return constants.UploaderPosition.Finance;
      }
      if (groups.manager?.includes(uploader)) {
        return constants.UploaderPosition.Manager;
      }

      // Do not call someone an Employee before both groups have been read.
      return groups.finance && groups.manager
        ? constants.UploaderPosition.Employee
        : "-";
    },
    [ceoEmail, groups],
  );
};

export default useUploaderPosition;
