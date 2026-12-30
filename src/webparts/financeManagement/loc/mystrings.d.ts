declare interface IFinanceManagementWebPartStrings {
  PropertyPaneDescription: string;
  BasicGroupName: string;
  DescriptionFieldLabel: string;
  ApproverGroupName: string;
  FinanceGrpIdFieldLabel: string;
  ManagerGrpIdFieldLabel: string;
  CEOEmailFieldLabel: string;
  AppLocalEnvironmentSharePoint: string;
  AppLocalEnvironmentTeams: string;
  AppLocalEnvironmentOffice: string;
  AppLocalEnvironmentOutlook: string;
  AppSharePointEnvironment: string;
  AppTeamsTabEnvironment: string;
  AppOfficeEnvironment: string;
  AppOutlookEnvironment: string;
  UnknownEnvironment: string;
}

declare module 'FinanceManagementWebPartStrings' {
  const strings: IFinanceManagementWebPartStrings;
  export = strings;
}
