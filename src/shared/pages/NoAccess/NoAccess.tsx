import * as React from "react";
import styles from "./NoAccess.module.scss";

// Shown when the user cannot access any module.
const NoAccess: React.FC = () => (
  <div className={styles.container}>
    <h1>No Access</h1>
    <p>You do not have access to this application.</p>
  </div>
);

export default NoAccess;
