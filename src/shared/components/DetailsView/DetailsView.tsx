import * as React from "react";
import styles from "./DetailsView.module.scss";

export interface IDetailItem {
  label: string;
  value?: React.ReactNode;
}

interface IDetailsViewProps {
  items: IDetailItem[];
}

// Read-only list of labels and their values.
const DetailsView: React.FC<IDetailsViewProps> = ({ items }) => (
  <dl className={styles.detailsGrid}>
    {items.map(({ label, value }) => (
      <div key={label}>
        <dt className={styles.label}>{label}</dt>
        <dd className={styles.value}>{value || "-"}</dd>
      </div>
    ))}
  </dl>
);

export default DetailsView;
