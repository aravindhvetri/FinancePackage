import * as React from "react";
import * as ReactDom from "react-dom";
import { Version } from "@microsoft/sp-core-library";
import {
  type IPropertyPaneConfiguration,
  PropertyPaneTextField,
} from "@microsoft/sp-property-pane";
import { BaseClientSideWebPart } from "@microsoft/sp-webpart-base";
import { IReadonlyTheme } from "@microsoft/sp-component-base";

import * as strings from "FinanceManagementWebPartStrings";
import { Provider } from "react-redux";
import { ISPFXContext, sp } from "@pnp/pnpjs";
import { store } from "../../redux/store/store";
import FinanceManagement from "./App/FinanceManagement";
import { IFinanceManagementProps } from "./App/IFinanceManagementProps";
import { SPComponentLoader } from "@microsoft/sp-loader";
require("../../../node_modules/primereact/resources/primereact.min.css");
import "primereact/resources/themes/bootstrap4-light-blue/theme.css";

export interface IFinanceManagementWebPartProps {
  description: string;
  FinanceGrpId: string;
  ManagerGrpId: string;
  CEOEmail: string;
}

export default class FinanceManagementWebPart extends BaseClientSideWebPart<IFinanceManagementWebPartProps> {
  private _isDarkTheme: boolean = false;
  private _environmentMessage: string = "";

  public render(): void {
    const element: React.ReactElement<IFinanceManagementProps> =
      React.createElement(FinanceManagement, {
        description: this.properties.description,
        isDarkTheme: this._isDarkTheme,
        environmentMessage: this._environmentMessage,
        hasTeamsContext: !!this.context.sdks.microsoftTeams,
        userDisplayName: this.context.pageContext.user.displayName,
        context: this.context,
        financeGrpId: this.properties.FinanceGrpId?.trim() || "",
        managerGrpId: this.properties.ManagerGrpId?.trim() || "",
        ceoEmail: this.properties.CEOEmail?.trim() || "",
      });

    ReactDom.render(
      React.createElement(
        Provider as React.FC<{ store: typeof store }>,
        { store },
        element,
      ),
      this.domElement,
    );
  }

  //Prime React Default Styles SetUp:
  public constructor() {
    super();
    SPComponentLoader.loadCss(
      "https://cdnjs.cloudflare.com/ajax/libs/primeicons/7.0.0/primeicons.css",
    );
    // SPComponentLoader.loadCss(
    //   "https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap"
    // );
    SPComponentLoader.loadCss(
      "https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap",
    );
  }

  protected onInit(): Promise<void> {
    sp.setup({
      spfxContext: this.context as unknown as ISPFXContext,
    });
    return this._getEnvironmentMessage().then((message) => {
      this._environmentMessage = message;
    });
  }

  private _getEnvironmentMessage(): Promise<string> {
    if (!!this.context.sdks.microsoftTeams) {
      // running in Teams, office.com or Outlook
      return this.context.sdks.microsoftTeams.teamsJs.app
        .getContext()
        .then((context) => {
          let environmentMessage: string = "";
          switch (context.app.host.name) {
            case "Office": // running in Office
              environmentMessage = this.context.isServedFromLocalhost
                ? strings.AppLocalEnvironmentOffice
                : strings.AppOfficeEnvironment;
              break;
            case "Outlook": // running in Outlook
              environmentMessage = this.context.isServedFromLocalhost
                ? strings.AppLocalEnvironmentOutlook
                : strings.AppOutlookEnvironment;
              break;
            case "Teams": // running in Teams
            case "TeamsModern":
              environmentMessage = this.context.isServedFromLocalhost
                ? strings.AppLocalEnvironmentTeams
                : strings.AppTeamsTabEnvironment;
              break;
            default:
              environmentMessage = strings.UnknownEnvironment;
          }

          return environmentMessage;
        });
    }

    return Promise.resolve(
      this.context.isServedFromLocalhost
        ? strings.AppLocalEnvironmentSharePoint
        : strings.AppSharePointEnvironment,
    );
  }

  protected onThemeChanged(currentTheme: IReadonlyTheme | undefined): void {
    if (!currentTheme) {
      return;
    }

    this._isDarkTheme = !!currentTheme.isInverted;
    const { semanticColors } = currentTheme;

    if (semanticColors) {
      this.domElement.style.setProperty(
        "--bodyText",
        semanticColors.bodyText || null,
      );
      this.domElement.style.setProperty("--link", semanticColors.link || null);
      this.domElement.style.setProperty(
        "--linkHovered",
        semanticColors.linkHovered || null,
      );
    }
  }

  protected onDispose(): void {
    ReactDom.unmountComponentAtNode(this.domElement);
  }

  protected get dataVersion(): Version {
    return Version.parse("1.0");
  }

  protected getPropertyPaneConfiguration(): IPropertyPaneConfiguration {
    return {
      pages: [
        {
          header: {
            description: strings.PropertyPaneDescription,
          },
          groups: [
            {
              groupName: strings.BasicGroupName,
              groupFields: [
                PropertyPaneTextField("description", {
                  label: strings.DescriptionFieldLabel,
                }),
              ],
            },
            {
              groupName: strings.ApproverGroupName,
              groupFields: [
                PropertyPaneTextField("FinanceGrpId", {
                  label: strings.FinanceGrpIdFieldLabel,
                }),
                PropertyPaneTextField("ManagerGrpId", {
                  label: strings.ManagerGrpIdFieldLabel,
                }),
                PropertyPaneTextField("CEOEmail", {
                  label: strings.CEOEmailFieldLabel,
                }),
              ],
            },
          ],
        },
      ],
    };
  }
}
