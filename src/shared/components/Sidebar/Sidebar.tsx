import * as React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import styles from "./Sidebar.module.scss";
import { INavItem } from "../../../types/Types";
import { useAppDispatch } from "../../../redux/store/store";
import { isNavItemActive } from "../../utils/NavHelper";
import { resetFiltersForNavKey } from "../../utils/resetModuleFilters";

interface ISidebarProps {
  navItems: INavItem[];
}

// Left navigation built from the allowed nav items.
const Sidebar: React.FC<ISidebarProps> = ({ navItems }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const location = useLocation();
  const pathname =
    location.pathname === "/" ? (navItems[0]?.path ?? "/") : location.pathname;

  const handleNavigate = (item: INavItem): void => {
    if (pathname === item.path) return;
    resetFiltersForNavKey(dispatch, item.key);
    navigate(item.path);
  };

  return (
    <div className={styles.sidebar}>
      <ul>
        {navItems.map((item) => (
          <li
            key={item.key}
            className={isNavItemActive(item, pathname) ? styles.active : ""}
            onClick={() => handleNavigate(item)}
          >
            {item.icon && <i className={item.icon} />}
            <span className={styles.menuLabel}>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;
