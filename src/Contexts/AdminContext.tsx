import React, { createContext, useContext, useState, useCallback } from 'react';

type AdminContextValue = {
  isAdmin: boolean;
  setAdmin: (value: boolean) => void;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setAdminState] = useState(false);
  const setAdmin = useCallback((value: boolean) => setAdminState(value), []);
  return (
    <AdminContext.Provider value={{ isAdmin, setAdmin }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  return ctx ?? { isAdmin: false, setAdmin: () => {} };
}
