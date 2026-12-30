import * as React from "react";
import loaderLogo from "../../../assets/png/TechnoRUCSLogo.png";
import styles from "./GlobalLoader.module.scss";

interface IGlobalLoaderProps {
  className?: string;
  imageClassName?: string;
  message?: string;
}

// Branded loading indicator.
const GlobalLoader: React.FC<IGlobalLoaderProps> = ({
  className,
  imageClassName,
  message,
}) => (
  <div className={className ?? styles.loaderWrapper}>
    <img
      src={loaderLogo}
      alt="Loading..."
      className={imageClassName ?? styles.loaderImage}
    />
    {message && <p>{message}</p>}
  </div>
);

export default GlobalLoader;
