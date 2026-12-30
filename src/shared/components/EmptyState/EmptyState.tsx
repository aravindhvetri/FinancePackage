import * as React from "react";
import styles from "./EmptyState.module.scss";

interface IEmptyStateProps {
  message: string;
}

// Message shown when there are no records.
const EmptyState: React.FC<IEmptyStateProps> = ({ message }) => (
  <div className={styles.customEmptyMessage}>
    <i className="pi pi-info-circle" style={{ marginRight: "8px" }} />
    {message}
  </div>
);

export default EmptyState;
