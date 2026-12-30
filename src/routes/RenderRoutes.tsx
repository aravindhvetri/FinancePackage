import * as React from "react";
import { Route } from "react-router-dom";
import { IAppRoute } from "./routes";
import { ICommonPageProps } from "../types/Types";
import { hasModuleAccess } from "../shared/utils/ModuleAccessHelper";

// Renders the routes the active role may access.
export const renderAppRoutes = (
  routes: IAppRoute[],
  activeRole: string,
  commonProps: ICommonPageProps,
): JSX.Element[] =>
  routes
    .filter((route) => hasModuleAccess(route.moduleKey, activeRole))
    .map(({ routePath, Component, componentProps }) => (
      <Route
        key={routePath}
        path={routePath}
        element={<Component {...commonProps} {...componentProps} />}
      />
    ));
