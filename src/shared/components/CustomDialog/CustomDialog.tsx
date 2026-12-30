import * as React from "react";
import { useState, useEffect } from "react";
import styles from "./CustomDialog.module.scss";
import classNames from "classnames";
import CloseIcon from "../CloseIcon/CloseIcon";

type ICustomDialogProps = {
  title?: React.ReactNode;
  visible: boolean;
  onHide: () => void;
  children?: React.ReactNode;
  size?: "sm" | "md" | "lg";
  fixedHeight?: boolean;
  fullHeight?: boolean;
  animate: boolean;
  compact?: boolean;
};

function CustomDialog({
  title,
  visible,
  onHide,
  children,
  size = "lg",
  fixedHeight = true,
  fullHeight = false,
  animate,
  compact = false,
}: ICustomDialogProps) {
  const [show, setShow] = useState(false);
  const [render, setRender] = useState(false);

  useEffect(() => {
    if (visible) {
      setShow(true);
      setRender(true);
      setTimeout(() => setShow(true), 10);
    } else {
      setShow(false);
      setTimeout(() => setRender(false), 200);
    }
  }, [visible]);

  if (!visible) {
    return null;
  }

  return (
    <div className={styles.overlay}>
      <div
        className={classNames(
          styles.content,
          styles[size],
          {
            [styles.visible]: show,
            [styles.fixedHeight]: fixedHeight,
            [styles.fullHeight]: fullHeight,
            [styles.animate]: animate,
            [styles.compact]: compact,
          },
        )}
      >
        <div
          className={classNames(styles.header, {
            [styles.compactHeader]: compact,
          })}
        >
          {!compact && <h2>{title ? title : null}</h2>}
          <button onClick={onHide}>
            <CloseIcon />
          </button>
        </div>
        <div
          className={classNames(styles.body, {
            [styles.compactBody]: compact,
          })}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export default CustomDialog;
