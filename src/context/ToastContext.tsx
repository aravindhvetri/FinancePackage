import * as React from "react";
import { createContext, useCallback, useContext, useMemo } from "react";
import { toast } from "react-toastify";
import { ToastContextType } from "../types/Types";

const ToastContext = createContext<ToastContextType>({
  showToast: () => undefined,
});

// Provides a shared toast notifier backed by react-toastify.
export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const showToast = useCallback<ToastContextType["showToast"]>(
    (severity, _summary, msg, id) => {
      toast[severity](msg, id ? { toastId: id } : undefined);
    },
    [],
  );
  const value = useMemo(() => ({ showToast }), [showToast]);
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
};

// Returns the shared toast notifier.
export const useToast = (): ToastContextType => useContext(ToastContext);

export interface IToastNotifier {
  (message: string): void;
  success: (message?: string) => void;
  info: (message?: string) => void;
  warn: (message?: string) => void;
  warning: (message?: string) => void;
  error: (message?: string) => void;
}

// Returns a notifier with the react-toastify call shape.
export const useToastNotifier = (): IToastNotifier => {
  const { showToast } = useToast();
  return useMemo(() => {
    const notifier = ((message: string) => {
      toast(message);
    }) as IToastNotifier;
    notifier.success = (message) => showToast("success", "Success", message);
    notifier.info = (message) => showToast("info", "Info", message);
    notifier.warn = (message) => showToast("warn", "Warning", message);
    notifier.warning = (message) => showToast("warn", "Warning", message);
    notifier.error = (message) => showToast("error", "Error", message);
    return notifier;
  }, [showToast]);
};
