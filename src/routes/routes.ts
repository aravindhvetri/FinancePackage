import * as React from "react";
import { ModuleKey } from "../types/Types";
import { constants } from "../config/constants";
import Dashboard from "../modules/dashboard/pages/Dashboard/Dashboard";
import Vendor from "../modules/vendor/pages/Vendor/Vendor";
import Freelancer from "../modules/freelancer/pages/Freelancer/Freelancer";
import ReadyForPayment from "../modules/readyForPayment/pages/ReadyForPayment/ReadyForPayment";
import PaymentHistory from "../modules/paymentHistory/pages/PaymentHistory/PaymentHistory";
import PayeePaymentHistory from "../modules/paymentHistory/pages/PayeePaymentHistory/PayeePaymentHistory";

export interface IAppRoute {
  routeName: string;
  routePath: string;
  moduleKey: ModuleKey;
  Component: React.ComponentType<any>;
  componentProps?: Record<string, unknown>;
}

interface IAppRouteConfig extends IAppRoute {
  children?: IAppRouteConfig[];
}

// Joins a parent path with a relative child path.
const joinRoutePath = (parentPath: string, childPath: string): string => {
  if (!childPath) return parentPath;
  return `${parentPath.replace(/\/$/, "")}/${childPath.replace(/^\//, "")}`;
};

// Flattens nested route configs into a single list.
const flattenRoutes = (
  configs: IAppRouteConfig[],
  parentPath = "",
): IAppRoute[] =>
  configs.reduce<IAppRoute[]>((acc, { children, ...config }) => {
    const routePath = parentPath
      ? joinRoutePath(parentPath, config.routePath)
      : config.routePath;
    acc.push({ ...config, routePath });
    if (children) acc.push(...flattenRoutes(children, routePath));
    return acc;
  }, []);

const payeeHistoryPath = `:id/${constants.RoutePaths.PayeePaymentHistory}`;

const routeConfig: IAppRouteConfig[] = [
  {
    routeName: "Dashboard",
    routePath: constants.RoutePaths.Dashboard,
    moduleKey: constants.ModuleKeys.Dashboard,
    Component: Dashboard,
  },
  {
    routeName: "Vendor",
    routePath: constants.RoutePaths.Vendor,
    moduleKey: constants.ModuleKeys.Vendor,
    Component: Vendor,
    children: [
      {
        routeName: "Vendor Payment History",
        routePath: payeeHistoryPath,
        moduleKey: constants.ModuleKeys.Vendor,
        Component: PayeePaymentHistory,
        componentProps: {
          navigateType: "vendor",
          backPath: constants.RoutePaths.Vendor,
        },
      },
    ],
  },
  {
    routeName: "Freelancer",
    routePath: constants.RoutePaths.Freelancer,
    moduleKey: constants.ModuleKeys.Freelancer,
    Component: Freelancer,
    children: [
      {
        routeName: "Freelancer Payment History",
        routePath: payeeHistoryPath,
        moduleKey: constants.ModuleKeys.Freelancer,
        Component: PayeePaymentHistory,
        componentProps: {
          navigateType: "freelancer",
          backPath: constants.RoutePaths.Freelancer,
        },
      },
    ],
  },
  {
    routeName: "Ready For Payment",
    routePath: constants.RoutePaths.ReadyForPayment,
    moduleKey: constants.ModuleKeys.ReadyForPayment,
    Component: ReadyForPayment,
  },
  {
    routeName: "Payment History",
    routePath: constants.RoutePaths.PaymentHistory,
    moduleKey: constants.ModuleKeys.PaymentHistory,
    Component: PaymentHistory,
  },
];

export const routes: IAppRoute[] = flattenRoutes(routeConfig);
