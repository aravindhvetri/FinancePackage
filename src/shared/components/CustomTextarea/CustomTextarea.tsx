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

// Multi-line text input. It cannot be dragged to resize; long text scrolls.
const CustomTextarea: React.FC<ICustomTextareaProps> = (props) => {
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // Grows the box with its text until the CSS max-height, then it scrolls.
  React.useEffect(() => {
    const textarea = textareaRef.current;
    if (!props.autoResize || !textarea || !textarea.offsetParent) return;

    textarea.style.height = "auto";
    // scrollHeight leaves out the borders, so add them back. The extra 1px stops
    // screen-scaling rounding from showing a scrollbar.
    const borders = textarea.offsetHeight - textarea.clientHeight;
    textarea.style.height = `${textarea.scrollHeight + borders + 1}px`;
  }, [props.autoResize, props.value]);

  return (
    <CustomField {...props}>
      <InputTextarea
        ref={textareaRef}
        id={props.id}
        value={props.value}
        onChange={props.onChange}
        rows={props.rows || 3}
        className={classNames(
          styles.inputTextarea,
          props.autoResize && styles.growingTextarea,
          props.className,
        )}
        disabled={props.disabled}
        placeholder={props.placeholder}
      />
    </CustomField>
  );
};

export default CustomTextarea;
