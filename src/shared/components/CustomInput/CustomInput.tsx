import * as React from "react";
import { ChangeEvent } from "react";
import { InputText } from "primereact/inputtext";
import classNames from "classnames";
import CustomField, { ICustomFieldBaseProps } from "../CustomField/CustomField";
import styles from "../CustomField/CustomField.module.scss";

export interface ICustomInputProps extends ICustomFieldBaseProps {
  onChange?: (value: ChangeEvent<HTMLInputElement>) => void;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
  onPaste?: React.ClipboardEventHandler<HTMLInputElement>;
  value?: string;
}

// Single-line text input.
const CustomInput: React.FC<ICustomInputProps> = (props) => (
  <CustomField {...props}>
    <InputText
      id={props.id}
      value={props.value}
      onChange={props.onChange}
      onKeyDown={props.onKeyDown}
      onPaste={props.onPaste}
      disabled={props.disabled}
      placeholder={props.placeholder}
      className={classNames(
        styles.inputText,
        props.className,
        props.error && styles.errorInput,
      )}
    />
  </CustomField>
);

export default CustomInput;
