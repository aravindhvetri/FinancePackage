import * as React from "react";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import classNames from "classnames";
import CustomField from "../CustomField/CustomField";
import fieldStyles from "../CustomField/CustomField.module.scss";
import styles from "./CustomCurrencyInput.module.scss";
import { ICustomInputProps } from "../CustomInput/CustomInput";
import { ICurrencyData } from "../../../types/Types";
import { constants } from "../../../config/constants";

export interface ICustomCurrencyInputProps extends ICustomInputProps {
  currencies: ICurrencyData[];
  currency: ICurrencyData | null;
  onCurrencyChange: (currency: ICurrencyData) => void;
  currencyDisabled?: boolean;
}

// Amount input joined with a currency dropdown.
const CustomCurrencyInput: React.FC<ICustomCurrencyInputProps> = ({
  currencies,
  currency,
  onCurrencyChange,
  currencyDisabled,
  ...props
}) => {
  const options = currencies.map((item) => ({
    label: `${item.Title} (${item.Symbol})`,
    value: item.Id,
  }));

  return (
    <CustomField {...props}>
      <div className={styles.group}>
        <Dropdown
          id={`${props.id}Currency`}
          aria-label="Currency"
          value={currency?.Id ?? null}
          options={options}
          optionLabel="label"
          placeholder={`${constants.DefaultCurrency.Title} (${constants.DefaultCurrency.Symbol})`}
          onChange={(e) => {
            const selected = currencies.find((item) => item.Id === e.value);
            if (selected) onCurrencyChange(selected);
          }}
          disabled={currencyDisabled ?? props.disabled}
          className={classNames(fieldStyles.dropdown, styles.currency)}
        />
        <InputText
          id={props.id}
          value={props.value}
          onChange={props.onChange}
          onKeyDown={props.onKeyDown}
          onPaste={props.onPaste}
          disabled={props.disabled}
          placeholder={props.placeholder}
          className={classNames(
            fieldStyles.inputText,
            styles.amount,
            props.error && fieldStyles.errorInput,
          )}
        />
      </div>
    </CustomField>
  );
};

export default CustomCurrencyInput;
