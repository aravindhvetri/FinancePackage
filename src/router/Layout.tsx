import * as React from "react";
import { ToastContainer } from "react-toastify";
import styles from "./Layout.module.scss";
import Sidebar from "../shared/components/Sidebar/Sidebar";
import { INavItem } from "../types/Types";

interface ILayoutProps {
  header: React.ReactNode;
  navItems: INavItem[];
  children: React.ReactNode;
}

// Application shell with header, sidebar and content area.
const Layout: React.FC<ILayoutProps> = ({ header, navItems, children }) => (
  <div className={styles.application}>
    {header}
    <div className={styles.workspace}>
      <Sidebar navItems={navItems} />
      <main className={styles.mainContent}>{children}</main>
    </div>
    <ToastContainer position="top-right" autoClose={3000} />
  </div>
);

export default Layout;
