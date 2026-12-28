import * as React from "react";
import { ChangeEvent } from "react";
import { InputTextarea } from "primereact/inputtextarea";
import classNames from "classnames";
import CustomField, { ICustomFieldBaseProps } from "../CustomField/CustomField";
import styles from "../CustomField/CustomField.module.scss";

export interface ICustomTextareaProps extends ICustomFieldBaseProps {
  autoResize?: boolean;
  onChange?: (value: ChangeEvent<HTMLTextAreaElement>) => void;
  rows?: number;
  value?: string;
}

// Multi-line text input.
const CustomTextarea: React.FC<ICustomTextareaProps> = (props) => (
  <CustomField {...props}>
    <InputTextarea
      id={props.id}
      autoResize={props.autoResize}
      value={props.value}
      onChange={props.onChange}
      rows={props.rows || 3}
      className={classNames(styles.inputTextarea, props.className)}
      disabled={props.disabled}
      placeholder={props.placeholder}
    />
  </CustomField>
);

export default CustomTextarea;
