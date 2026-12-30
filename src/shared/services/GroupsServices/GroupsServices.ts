import { WebPartContext } from "@microsoft/sp-webpart-base";

interface IGraphMemberPage {
  value: { mail?: string; userPrincipalName?: string }[];
  "@odata.nextLink"?: string;
}

// Returns the lowercase emails of an Azure AD group's members, nested groups included.
export const getGroupMemberEmails = async (
  context: WebPartContext,
  groupId: string,
): Promise<{ data?: string[]; error?: unknown }> => {
  try {
    const client = await context.msGraphClientFactory.getClient("3");
    const emails: string[] = [];
    let url: string | undefined =
      `/groups/${encodeURIComponent(groupId)}/transitiveMembers` +
      "?$select=mail,userPrincipalName&$top=999";

    // Graph returns large groups a page at a time.
    while (url) {
      const page: IGraphMemberPage = await client.api(url).get();

      page.value.forEach(({ mail, userPrincipalName }) => {
        if (mail) emails.push(mail.toLowerCase());
        if (userPrincipalName) emails.push(userPrincipalName.toLowerCase());
      });
      url = page["@odata.nextLink"];
    }

    return { data: emails };
  } catch (error) {
    console.error("Error loading group members:", error);
    return { error };
  }
};
