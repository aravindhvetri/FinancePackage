import * as React from "react";
import { Calendar } from "primereact/calendar";
import { FormEvent, Nullable } from "primereact/ts-helpers";
import classNames from "classnames";
import CustomField, { ICustomFieldBaseProps } from "../CustomField/CustomField";
import styles from "../CustomField/CustomField.module.scss";

export interface ICustomCalendarProps extends ICustomFieldBaseProps {
  onChange?: (
    event: FormEvent<Date, React.SyntheticEvent<Element, Event>>,
  ) => void;
  value?: Nullable<Date>;
  showIcon?: boolean;
  showTime?: boolean;
  hourFormat?: "12" | "24";
  dateFormat?: string;
}

// Date picker.
const CustomCalendar: React.FC<ICustomCalendarProps> = (props) => (
  <CustomField {...props}>
    <Calendar
      id={props.id}
      value={props.value}
      onChange={props.onChange}
      showIcon={props.showIcon}
      className={classNames(styles.calendar, props.className)}
      disabled={props.disabled}
      placeholder={props.placeholder}
      showTime={props.showTime}
      hourFormat={props.hourFormat}
      dateFormat={props.dateFormat}
    />
  </CustomField>
);

export default CustomCalendar;
