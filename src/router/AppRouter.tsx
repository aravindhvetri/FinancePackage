import * as React from "react";
import { useLayoutEffect, useMemo } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import "../shared/styles/variables.css";
import "../assets/styles/style.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "react-toastify/dist/ReactToastify.css";
import Layout from "./Layout";
import Header from "../shared/components/Header/Header";
import NoAccess from "../shared/pages/NoAccess/NoAccess";
import NotFound from "../shared/pages/NotFound/NotFound";
import { routes } from "../routes/routes";
import { renderAppRoutes } from "../routes/RenderRoutes";
import { constants } from "../config/constants";
import { ICommonPageProps } from "../types/Types";
import { useUserRoleSession } from "../shared/hooks/useUserRoleSession";
import { getNavItems } from "../shared/utils/NavHelper";
import { getFirstAccessibleModulePath } from "../shared/utils/ModuleAccessHelper";
import { IFinanceManagementProps } from "../webparts/financeManagement/App/IFinanceManagementProps";
import { useAppDispatch } from "../redux/store/store";
import { setApproverSettings } from "../redux/features/ApproverSettingsSlice";

// App shell that wires the user session and routed modules.
const AppRouterContent: React.FC<IFinanceManagementProps> = ({
  context,
  financeGrpId,
  managerGrpId,
  ceoEmail,
}) => {
  const { isPageLoaded, activeRole, hasAnyAccess, initializeUserSession } =
    useUserRoleSession();
  const dispatch = useAppDispatch();

  useLayoutEffect(() => {
    initializeUserSession(context);
  }, [context, initializeUserSession]);

  useLayoutEffect(() => {
    dispatch(setApproverSettings({ financeGrpId, managerGrpId, ceoEmail }));
  }, [dispatch, financeGrpId, managerGrpId, ceoEmail]);

  const navItems = useMemo(() => getNavItems(activeRole), [activeRole]);
  const homePath =
    getFirstAccessibleModulePath(constants.FinanceTeamNavItems, activeRole) ??
    "/no_access";

  const commonProps: ICommonPageProps = useMemo(
    () => ({
      context,
      userName: context.pageContext.user.displayName,
      userEmail: context.pageContext.user.email,
      currentManagerType: activeRole,
    }),
    [context, activeRole],
  );

  return (
    <Layout header={<Header />} navItems={navItems}>
      {isPageLoaded && (
        <Routes>
          {renderAppRoutes(routes, activeRole, commonProps)}
          {hasAnyAccess && (
            <Route path="/" element={<Navigate to={homePath} replace />} />
          )}
          {hasAnyAccess && (
            <Route path="*" element={<NotFound homePath={homePath} />} />
          )}
          {!hasAnyAccess && <Route path="*" element={<NoAccess />} />}
        </Routes>
      )}
    </Layout>
  );
};

export default AppRouterContent;
