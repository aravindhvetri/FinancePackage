import * as React from "react";
import styles from "./NavBarStyle.module.scss";

interface ILeftNavBarProps {
  context: any;
  selectedMenu: string;
  setSelectedMenu: (menu: string) => void;
  onNewRequestClick: () => void;
}

function LeftNavBar({
  selectedMenu,
  setSelectedMenu,
  onNewRequestClick,
}: ILeftNavBarProps) {
  const menuItems = [
    {
      key: "Dashboard",
      label: "Dashboard",
      icon: "fa-solid fa-table-cells-large",
    },
    { key: "Vendor", label: "Vendor", icon: "fa-solid fa-users" },
    { key: "Freelancer", label: "Freelancer", icon: "fa-solid fa-briefcase" },
    {
      key: "ReadyForPayment",
      label: "Ready For Payment",
      icon: "fa-regular fa-credit-card",
    },
    {
      key: "PaymentHistory",
      label: "Payment History",
      icon: "fa-regular fa-clock",
    },
  ];

  return (
    <div className={styles.sidebar}>
      {/* <button
        type="button"
        className={styles.newRequest}
        onClick={onNewRequestClick}
      >
        <i className="fa-solid fa-plus" />
        <span>New Request</span>
      </button> */}
      <ul>
        {menuItems.map(({ key, label, icon }) => (
          <li
            key={key}
            className={selectedMenu === key ? styles.active : ""}
            onClick={() => setSelectedMenu(key)}
          >
            {icon && <i className={icon} />}
            <span className={styles.menuLabel}>{label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default LeftNavBar;
