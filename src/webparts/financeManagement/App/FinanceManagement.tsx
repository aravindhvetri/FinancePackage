import * as React from "react";
import "./FinanceManagement.module.scss";
import { HashRouter } from "react-router-dom";
import type { IFinanceManagementProps } from "./IFinanceManagementProps";
import { LoaderProvider } from "../../../context/LoaderContext";
import { ToastProvider } from "../../../context/ToastContext";
import AppRouterContent from "../../../router/AppRouter";

// Root app wrapping the hash router and UI providers.
const FinanceManagement: React.FC<IFinanceManagementProps> = (props) => (
  <div>
    <HashRouter>
      <LoaderProvider>
        <ToastProvider>
          <AppRouterContent {...props} />
        </ToastProvider>
      </LoaderProvider>
    </HashRouter>
  </div>
);

export default FinanceManagement;
