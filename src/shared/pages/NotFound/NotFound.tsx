import * as React from "react";
import { Link } from "react-router-dom";
import styles from "./NotFound.module.scss";

interface INotFoundProps {
  homePath: string;
}

// Shown for unknown routes.
const NotFound: React.FC<INotFoundProps> = ({ homePath }) => (
  <div className={styles.container}>
    <h1>Page Not Found</h1>
    <Link to={homePath}>Go to Dashboard</Link>
  </div>
);

export default NotFound;
