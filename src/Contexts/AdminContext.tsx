import React, { createContext, useContext, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';

type AdminContextValue = {
  isAdmin: boolean;
  hasAdminRole: boolean;
  setAdmin: (value: boolean) => void;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const { profile } = useAuth();
  const hasAdminRole = profile?.role === 'admin';
  const [adminModeOn, setAdminModeOn] = useState(true);
  const isAdmin = hasAdminRole && adminModeOn;
  const setAdmin = useCallback((value: boolean) => setAdminModeOn(value), []);
  return (
    <AdminContext.Provider value={{ isAdmin, hasAdminRole, setAdmin }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  return ctx ?? { isAdmin: false, hasAdminRole: false, setAdmin: () => {} };
}
