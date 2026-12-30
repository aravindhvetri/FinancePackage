import * as React from "react";
import {
  PeoplePicker,
  PrincipalType,
} from "@pnp/spfx-controls-react/lib/PeoplePicker";
import CustomField, { ICustomFieldBaseProps } from "../CustomField/CustomField";
import styles from "../CustomField/CustomField.module.scss";

export interface ICustomPeoplePickerProps extends ICustomFieldBaseProps {
  context?: any;
  personSelectionLimit?: number;
  showtooltip?: boolean;
  ensureUser?: boolean;
  principalTypes?: PrincipalType[];
  webAbsoluteUrl?: any;
  defaultSelectedUsers?: any[];
  onChange?: (items: any[]) => void;
}

// SharePoint people picker.
const CustomPeoplePicker: React.FC<ICustomPeoplePickerProps> = (props) => (
  <CustomField {...props}>
    <div className={styles.peoplePicker}>
      <PeoplePicker
        context={props.context}
        personSelectionLimit={props.personSelectionLimit}
        showtooltip={props.showtooltip}
        ensureUser={props.ensureUser}
        principalTypes={props.principalTypes}
        webAbsoluteUrl={props.webAbsoluteUrl}
        defaultSelectedUsers={props.defaultSelectedUsers}
        onChange={props.onChange}
        disabled={props.disabled}
      />
    </div>
  </CustomField>
);

export default CustomPeoplePicker;
