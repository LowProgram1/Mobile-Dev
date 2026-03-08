import React, { createContext, useContext, useState, useCallback } from 'react';

export type HeaderOptions = {
  canGoBack: boolean;
  title: string;
  /** Called when back is pressed; use stack’s navigation.goBack() so GO_BACK is handled by the correct navigator. */
  onGoBack?: () => void;
} | null;

type HeaderContextValue = {
  headerOptions: HeaderOptions;
  setHeaderOptions: (options: HeaderOptions) => void;
};

const HeaderContext = createContext<HeaderContextValue | null>(null);

export function HeaderProvider({ children }: { children: React.ReactNode }) {
  const [headerOptions, setHeaderOptionsState] = useState<HeaderOptions>({
    canGoBack: false,
    title: 'Dashboard',
  });
  const setHeaderOptions = useCallback((options: HeaderOptions) => {
    setHeaderOptionsState(options ?? { canGoBack: false, title: 'CC Tracker', onGoBack: undefined });
  }, []);

  return (
    <HeaderContext.Provider value={{ headerOptions, setHeaderOptions }}>
      {children}
    </HeaderContext.Provider>
  );
}

export function useHeaderOptions() {
  const ctx = useContext(HeaderContext);
  return (
    ctx ?? {
      headerOptions: { canGoBack: false, title: 'CC Tracker' },
      setHeaderOptions: () => {},
    }
  );
}
