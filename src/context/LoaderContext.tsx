import * as React from "react";
import { createContext, useContext, useMemo, useState } from "react";

export interface ILoaderContextType {
  loading: boolean;
  setLoading: (value: boolean) => void;
}

const LoaderContext = createContext<ILoaderContextType>({
  loading: false,
  setLoading: () => undefined,
});

// Provides app-wide loading state.
export const LoaderProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [loading, setLoading] = useState(false);
  const value = useMemo(() => ({ loading, setLoading }), [loading]);
  return (
    <LoaderContext.Provider value={value}>{children}</LoaderContext.Provider>
  );
};

// Returns the app-wide loading state.
export const useLoader = (): ILoaderContextType => useContext(LoaderContext);
