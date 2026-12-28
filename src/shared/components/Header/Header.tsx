import * as React from "react";
import styles from "./Header.module.scss";
import companyLogo from "../../../assets/png/techalogo.png";

// Application top bar.
const Header: React.FC = () => (
  <header className={styles.topBar}>
    <img src={companyLogo} alt="TechnoRUCS" className={styles.companyLogo} />
    <div className={styles.productName}>
      <span className={styles.productDot} />
      <span>PAYMENT REQUESTS</span>
    </div>
  </header>
);

export default Header;
