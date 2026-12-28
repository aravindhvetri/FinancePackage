import * as React from "react";
import classNames from "classnames";
import styles from "./CustomField.module.scss";
import "../mainStyles.scss";

export interface ICustomFieldBaseProps {
  id?: string;
  label?: React.ReactNode;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  inputAreaClassName?: string;
  error?: string;
  labelClassName?: string;
}

interface ICustomFieldProps extends ICustomFieldBaseProps {
  children: React.ReactNode;
}

// Shared label, input area and error wrapper for form controls.
const CustomField: React.FC<ICustomFieldProps> = (props) => (
  <div className={styles.field}>
    {props.label && (
      <label
        htmlFor={props.id}
        className={classNames(styles.label, props.labelClassName)}
      >
        {props.label}
      </label>
    )}

    <div className={classNames(styles.inputArea, props.inputAreaClassName)}>
      {props.children}
    </div>

    {props.error && <small className={styles.errorText}>{props.error}</small>}
  </div>
);

export default CustomField;
