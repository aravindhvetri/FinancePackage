import * as React from "react";
import { Dropdown, DropdownChangeEvent } from "primereact/dropdown";
import { SelectItem } from "primereact/selectitem";
import classNames from "classnames";
import CustomField, { ICustomFieldBaseProps } from "../CustomField/CustomField";
import styles from "../CustomField/CustomField.module.scss";

export interface ICustomDropdownProps extends ICustomFieldBaseProps {
  options: SelectItem[];
  onChange?: (value: DropdownChangeEvent) => void;
  checkmark?: boolean;
  highlightOnSelect?: boolean;
  value?: any;
  filter?: boolean;
  filterPlaceholder?: string;
  style?: React.CSSProperties;
}

// Single-select dropdown.
const CustomDropdown: React.FC<ICustomDropdownProps> = (props) => (
  <CustomField {...props}>
    <Dropdown
      id={props.id}
      value={props.value}
      onChange={props.onChange}
      options={props.options}
      optionLabel="label"
      valueTemplate={(option) =>
        option ? (
          <div title={option.label}>{option.label}</div>
        ) : (
          <span>{props.placeholder || "Select an option"}</span>
        )
      }
      placeholder={props.placeholder || "Select an option"}
      disabled={props.disabled}
      className={classNames(styles.dropdown, props.className)}
      filter={props.filter || false}
      filterPlaceholder={props.filterPlaceholder || "Search"}
      style={props.style}
    />
  </CustomField>
);

export default CustomDropdown;
